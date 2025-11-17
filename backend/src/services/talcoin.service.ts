/**
 * TalCoin Service
 *
 * Sisaldab kogu TalCoin süsteemi äriloogikat:
 * - Andmete initsialiseerimist
 * - Statistika päringuid
 * - Klikkimise loogikat
 *
 */

import {supabase} from '../lib/supabase.js'
import {TalcoinStats, ClickResponse} from '../types/talcoin.types.js'
import {UpgradeService} from './upgrade.service.js'

export class TalcoinService {
    /**
     * Initialize user TalCoin data if it doesn't exist
     * OPTIMEERITUD: Tagastab ka statistika kohe
     */
    static async initializeUserData(userId: string): Promise<{ initialized: boolean, stats: TalcoinStats }> {
        try {
            let initialized = false

            // OPTIMEERITUD: Kontrolli mõlemat tabelit paralleelselt
            const [userData, talcoinData] = await Promise.all([
                supabase.from('user_data').select('user_id, talcoin').eq('user_id', userId).single(),
                supabase.from('user_talcoin_data').select('user_id, talcoin_level, overall_clicks').eq('user_id', userId).single()
            ])

            // Loo user_data kui puudub
            if (!userData.data) {
                const {error: insertError} = await supabase
                    .from('user_data')
                    .insert({ user_id: userId, talcoin: 0 })
                if (insertError) throw insertError
                initialized = true
            }

            // Loo user_talcoin_data kui puudub
            if (!talcoinData.data) {
                const {error: insertError} = await supabase
                    .from('user_talcoin_data')
                    .insert({ user_id: userId, talcoin_level: 1, overall_clicks: 0 })
                if (insertError) throw insertError
                initialized = true
            }

            // OPTIMEERITUD: Hangi ja tagasta statistika kohe
            const stats = await this.getUserStats(userId)

            return { initialized, stats }
        } catch (error: any) {
            console.error('Detailed error:', error)
            throw new Error(`Failed to initialize user data: ${error.message || JSON.stringify(error)}`)
        }
    }

    /**
     * Get user's TalCoin statistics
     * OPTIMEERITUD: Kasutab paralleelseid päringuid
     */
    static async getUserStats(userId: string): Promise<TalcoinStats> {
        try {
            // OPTIMEERITUD: Tee kõik 3 päringut paralleelselt
            const [userData, progressData] = await Promise.all([
                supabase.from('user_data').select('talcoin').eq('user_id', userId).maybeSingle(),
                supabase.from('user_talcoin_data').select('talcoin_level, overall_clicks').eq('user_id', userId).maybeSingle()
            ])

            if (userData.error) throw userData.error
            if (progressData.error) throw progressData.error

            // Kui kasutajal pole kirjeid, tagasta vaikeväärtused
            if (!userData.data || !progressData.data) {
                return {
                    coinLevel: 1,
                    clicksToNextLevel: 10,
                    totalClicks: 0,
                    talCoinAmount: 0
                }
            }

            // Loe level info (võib olla cache'is tulevikus)
            const {data: currentLevel, error: levelError} = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', progressData.data.talcoin_level)
                .single()

            if (levelError) throw levelError

            // Arvuta klikke järgmise tasemeni
            const clicksToNextLevel = currentLevel.clicks_to_next_level - progressData.data.overall_clicks

            return {
                coinLevel: progressData.data.talcoin_level,
                clicksToNextLevel: Math.max(0, clicksToNextLevel),
                totalClicks: progressData.data.overall_clicks,
                talCoinAmount: userData.data.talcoin
            }
        } catch (error: any) {
            console.error('Detailed error:', error)
            throw new Error(`Failed to get user stats: ${error.message || JSON.stringify(error)}`)
        }
    }

    /**
     * Process click - WITH UPGRADES
     * - Applies click multiplier from upgrades
     * - Kombineeritud päringud
     * - Paralleel operatsioonid
     */
    static async processClick(userId: string): Promise<ClickResponse> {
        try {
            // OPTIMEERITUD: Loe kõik vajalik paralleelselt (INCLUDING UPGRADE STATS)
            const [currentProgress, currentLevelInfo, upgradeStats] = await Promise.all([
                supabase.from('user_talcoin_data')
                    .select('talcoin_level, overall_clicks')
                    .eq('user_id', userId)
                    .maybeSingle(), // Kasuta maybeSingle() et vältida PGRST116 viga
                supabase.from('talcoin_levels')
                    .select('level, clicks_to_next_level')
                    .order('level', { ascending: true }),
                UpgradeService.getUserUpgradeStats(userId)
            ])

            if (currentProgress.error) throw currentProgress.error
            if (currentLevelInfo.error) throw currentLevelInfo.error

            // Kui kasutajal pole user_talcoin_data kirjet, loo see
            let progressData = currentProgress.data
            if (!progressData) {
                const { error: insertError } = await supabase
                    .from('user_talcoin_data')
                    .insert({
                        user_id: userId,
                        talcoin_level: 1,
                        overall_clicks: 0
                    })
                
                if (insertError) throw insertError

                // Alusta esimesest klikist
                progressData = {
                    talcoin_level: 1,
                    overall_clicks: 0
                }
            }

            // Calculate coins to add (1 * click_multiplier from upgrades)
            let coinsToAdd = Math.floor(1 * upgradeStats.click_multiplier)
            
            // Apply luck boost (chance to double coins)
            if (upgradeStats.luck_boost > 0) {
                const luckRoll = Math.random()
                if (luckRoll < upgradeStats.luck_boost) {
                    // Lucky! Double the coins
                    coinsToAdd = coinsToAdd * 2
                    console.log(`🍀 Lucky hit! ${upgradeStats.luck_boost * 100}% chance triggered. Coins doubled!`)
                }
            }

            // Arvuta uued väärtused
            const newOverallClicks = progressData.overall_clicks + 1
            let newLevel = progressData.talcoin_level
            let leveledUp = false

            // Leia praeguse level info (cache'ime kõik levelid mälus)
            const currentLevel = currentLevelInfo.data.find(l => l.level === progressData.talcoin_level)
            if (!currentLevel) throw new Error('Level info not found')

            // Kas jõudsime järgmise tasemeni?
            if (newOverallClicks >= currentLevel.clicks_to_next_level) {
                newLevel = progressData.talcoin_level + 1
                leveledUp = true
            }

            // OPTIMEERITUD: Uuenda mõlemat tabelit paralleelselt
            const [progressUpdate, talcoinUpdate] = await Promise.all([
                supabase.from('user_talcoin_data')
                    .update({
                        overall_clicks: newOverallClicks,
                        talcoin_level: newLevel
                    })
                    .eq('user_id', userId),
                supabase.rpc('increment_talcoin', {
                    user_id_param: userId,
                    amount: coinsToAdd  // Apply multiplier here!
                })
            ])

            if (progressUpdate.error) throw progressUpdate.error
            if (talcoinUpdate.error) throw talcoinUpdate.error

            // Arvuta clicksToNextLevel
            let clicksToNextLevel: number
            if (leveledUp) {
                const nextLevel = currentLevelInfo.data.find(l => l.level === newLevel)
                clicksToNextLevel = nextLevel ? nextLevel.clicks_to_next_level - newOverallClicks : 0
            } else {
                clicksToNextLevel = currentLevel.clicks_to_next_level - newOverallClicks
            }

            // Loe uus TalCoin kogus
            const {data: updatedUserData, error: userDataError} = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .maybeSingle() // Kasuta maybeSingle() et vältida PGRST116 viga

            if (userDataError) throw userDataError

            // Kui kasutajal pole user_data kirjet, tagasta 0 (see peaks olema haruldane)
            const talCoinAmount = updatedUserData?.talcoin ?? 0

            return {
                coinLevel: newLevel,
                clicksToNextLevel: Math.max(0, clicksToNextLevel),
                totalClicks: newOverallClicks,
                talCoinAmount: talCoinAmount,
                leveledUp: leveledUp
            }
        } catch (error: any) {
            console.error('Detailed click error:', error)
            throw new Error(`Failed to process click: ${error.message || JSON.stringify(error)}`)
        }
    }
}