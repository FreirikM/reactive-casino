/**
 * TalCoin Upgrades Service
 * 
 * Handles all upgrade-related business logic:
 * - Fetching available upgrades
 * - Purchasing upgrades
 * - Calculating upgrade effects
 * - Validating purchases
 */

import { supabase } from '../lib/supabase.js'
import { TalcoinUpgrade, UserUpgrade, UpgradeWithUserData, UserUpgradesStats, PurchaseUpgradeResponse } from '../types/upgrade.types.js'

export class UpgradeService {
    /**
     * Get all available upgrades for a user
     * Includes user's current level for each upgrade and calculated prices
     */
    static async getAvailableUpgrades(userId: string, userLevel: number): Promise<UpgradeWithUserData[]> {
        try {
            // Fetch all active upgrades, sorted by required level first, then sort_order
            const { data: upgrades, error: upgradesError } = await supabase
                .from('talcoin_upgrades')
                .select('*')
                .eq('is_active', true)
                .order('required_level', { ascending: true })
                .order('sort_order', { ascending: true })

            if (upgradesError) throw upgradesError

            // Fetch user's purchased upgrades
            const { data: userUpgrades, error: userUpgradesError } = await supabase
                .from('user_talcoin_upgrades')
                .select('upgrade_id, current_level')
                .eq('user_id', userId)

            if (userUpgradesError) throw userUpgradesError

            // Create a map of user's upgrade levels
            const userUpgradeMap = new Map<number, number>()
            userUpgrades?.forEach(ug => {
                userUpgradeMap.set(ug.upgrade_id, ug.current_level)
            })

            // Combine data
            const upgradesWithUserData: UpgradeWithUserData[] = upgrades.map(upgrade => {
                const userUpgradeLevel = userUpgradeMap.get(upgrade.id) || 0
                const nextLevel = userUpgradeLevel + 1
                
                // Calculate next price using exponential scaling
                const nextPrice = Math.floor(upgrade.base_price * Math.pow(1.5, userUpgradeLevel))
                
                // Check if can upgrade
                const canUpgrade = userLevel >= upgrade.required_level && nextLevel <= upgrade.max_level
                const isMaxed = userUpgradeLevel >= upgrade.max_level

                return {
                    ...upgrade,
                    user_level: userUpgradeLevel > 0 ? userUpgradeLevel : null,
                    next_price: nextPrice,
                    can_upgrade: canUpgrade,
                    is_maxed: isMaxed
                }
            })

            return upgradesWithUserData
        } catch (error: any) {
            console.error('Get available upgrades error:', error)
            throw new Error(`Failed to get available upgrades: ${error.message}`)
        }
    }

    /**
     * Get user's purchased upgrades
     */
    static async getUserUpgrades(userId: string): Promise<(UserUpgrade & TalcoinUpgrade)[]> {
        try {
            const { data, error } = await supabase
                .from('user_talcoin_upgrades')
                .select(`
                    *,
                    upgrade:talcoin_upgrades(*)
                `)
                .eq('user_id', userId)

            if (error) throw error

            // Flatten the nested structure
            return data.map(item => ({
                ...item,
                ...item.upgrade
            }))
        } catch (error: any) {
            console.error('Get user upgrades error:', error)
            throw new Error(`Failed to get user upgrades: ${error.message}`)
        }
    }

    /**
     * Purchase or upgrade an upgrade
     */
    static async purchaseUpgrade(userId: string, upgradeId: number): Promise<PurchaseUpgradeResponse> {
        try {
            // 1. Get upgrade details
            const { data: upgrade, error: upgradeError } = await supabase
                .from('talcoin_upgrades')
                .select('*')
                .eq('id', upgradeId)
                .eq('is_active', true)
                .single()

            if (upgradeError || !upgrade) {
                throw new Error('Upgrade not found or inactive')
            }

            // 2. Get user's current TalCoin and level
            const [userData, progressData, existingUpgrade] = await Promise.all([
                supabase.from('user_data').select('talcoin').eq('user_id', userId).single(),
                supabase.from('user_talcoin_data').select('talcoin_level').eq('user_id', userId).single(),
                supabase.from('user_talcoin_upgrades').select('current_level').eq('user_id', userId).eq('upgrade_id', upgradeId).single()
            ])

            if (userData.error) throw userData.error
            if (progressData.error) throw progressData.error

            const currentTalcoin = userData.data.talcoin
            const userLevel = progressData.data.talcoin_level
            const currentUpgradeLevel = existingUpgrade.data?.current_level || 0

            // 3. Validate purchase
            if (userLevel < upgrade.required_level) {
                throw new Error(`Requires level ${upgrade.required_level}. You are level ${userLevel}.`)
            }

            if (currentUpgradeLevel >= upgrade.max_level) {
                throw new Error('Upgrade is already at max level')
            }

            // 4. Calculate price
            const price = Math.floor(upgrade.base_price * Math.pow(1.5, currentUpgradeLevel))

            if (currentTalcoin < price) {
                throw new Error(`Not enough TalCoin. Need ${price}, have ${currentTalcoin}.`)
            }

            // 5. Process purchase
            const newLevel = currentUpgradeLevel + 1
            const newTalcoin = currentTalcoin - price

            // Update TalCoin balance
            const { error: balanceError } = await supabase
                .from('user_data')
                .update({ talcoin: newTalcoin })
                .eq('user_id', userId)

            if (balanceError) throw balanceError

            // Insert or update user upgrade
            let userUpgrade: UserUpgrade

            if (currentUpgradeLevel === 0) {
                // First purchase - insert
                const { data: newUpgrade, error: insertError } = await supabase
                    .from('user_talcoin_upgrades')
                    .insert({
                        user_id: userId,
                        upgrade_id: upgradeId,
                        current_level: 1,
                        total_spent: price
                    })
                    .select()
                    .single()

                if (insertError) throw insertError
                userUpgrade = newUpgrade
            } else {
                // Upgrade existing - update
                const { data: updatedUpgrade, error: updateError } = await supabase
                    .from('user_talcoin_upgrades')
                    .update({
                        current_level: newLevel,
                        total_spent: supabase.rpc('increment', { x: price }),
                        last_upgraded_at: new Date().toISOString()
                    })
                    .eq('user_id', userId)
                    .eq('upgrade_id', upgradeId)
                    .select()
                    .single()

                if (updateError) throw updateError
                userUpgrade = updatedUpgrade
            }

            return {
                success: true,
                upgrade: userUpgrade,
                new_talcoin_amount: newTalcoin,
                message: `${upgrade.upgrade_name} upgraded to level ${newLevel}!`
            }
        } catch (error: any) {
            console.error('Purchase upgrade error:', error)
            throw new Error(error.message || 'Failed to purchase upgrade')
        }
    }

    /**
     * Get user's combined upgrade stats
     * Used to calculate actual effects during gameplay
     */
    static async getUserUpgradeStats(userId: string): Promise<UserUpgradesStats> {
        try {
            // Fetch all user's active upgrades with details
            const { data: userUpgrades, error } = await supabase
                .from('user_talcoin_upgrades')
                .select(`
                    current_level,
                    upgrade:talcoin_upgrades(effect_type, effect_value)
                `)
                .eq('user_id', userId)

            if (error) throw error

            // Calculate combined effects
            const stats: UserUpgradesStats = {
                click_multiplier: 1,
                auto_clicker_rate: 0,
                auto_click_speed: 2.0,  // Default: 2 seconds (level 1)
                luck_boost: 0,
                level_boost: 0,
                passive_income_rate: 0
            }

            userUpgrades?.forEach(ug => {
                const upgrade = ug.upgrade as any
                
                switch (upgrade.effect_type) {
                    case 'click_multiplier':
                        // Take the highest multiplier (they don't stack, they replace)
                        stats.click_multiplier = Math.max(stats.click_multiplier, upgrade.effect_value)
                        break
                    case 'auto_clicker':
                        // Auto clickers stack with their levels
                        stats.auto_clicker_rate += upgrade.effect_value * ug.current_level
                        break
                    case 'auto_click_speed':
                        // Take the lowest (fastest) speed - they replace each other
                        stats.auto_click_speed = Math.min(stats.auto_click_speed, upgrade.effect_value)
                        break
                    case 'luck_boost':
                        // Take the highest luck boost (they don't stack, they replace)
                        stats.luck_boost = Math.max(stats.luck_boost, upgrade.effect_value * ug.current_level)
                        break
                    case 'level_boost':
                        // Level boosts stack additively
                        stats.level_boost += upgrade.effect_value * ug.current_level
                        break
                    case 'passive_income':
                        // Passive income stacks
                        stats.passive_income_rate += upgrade.effect_value * ug.current_level
                        break
                }
            })

            return stats
        } catch (error: any) {
            console.error('Get user upgrade stats error:', error)
            throw new Error(`Failed to get user upgrade stats: ${error.message}`)
        }
    }
}

