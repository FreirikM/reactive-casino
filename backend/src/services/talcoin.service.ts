/**
 * TalCoin Service
 *
 * Sisaldab kogu TalCoin süsteemi äriloogikat:
 * - Andmete initsialiseerimist
 * - Statistika päringuid
 * - Klikkimise loogikat
 */

import { supabase } from '../lib/supabase.js'
import { TalcoinStats, ClickResponse } from '../types/talcoin.types.js'

export class TalcoinService {
    /**
     * Initialize user TalCoin data if it doesn't exist
     */
    static async initializeUserData(userId: string): Promise<{ initialized: boolean }> {
        try {
            // Check if user_data exists
            const { data: userData } = await supabase
                .from('user_data')
                .select('user_id')
                .eq('user_id', userId)
                .single()

            // Create if doesn't exist
            if (!userData) {
                const { error: insertError } = await supabase
                    .from('user_data')
                    .insert({
                        user_id: userId,
                        talcoin: 0
                    })

                if (insertError) throw insertError
            }

            // Check if user_talcoin_data exists
            const { data: talcoinData } = await supabase
                .from('user_talcoin_data')
                .select('user_id')
                .eq('user_id', userId)
                .single()

            // Create if doesn't exist
            if (!talcoinData) {
                const { error: insertError } = await supabase
                    .from('user_talcoin_data')
                    .insert({
                        user_id: userId,
                        talcoin_level: 1,
                        overall_clicks: 0
                    })

                if (insertError) throw insertError
            }

            return { initialized: !userData || !talcoinData }
        } catch (error: any) {
            console.error('Detailed error:', error)
            throw new Error(`Failed to initialize user data: ${error.message || JSON.stringify(error)}`)
        }
    }

    /**
     * Get user's TalCoin statistics
     */
    static async getUserStats(userId: string): Promise<TalcoinStats> {
        try {
            // Fetch user's TalCoin amount
            const { data: userData, error: userDataError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single()

            if (userDataError) throw userDataError

            // Fetch user's progression data
            const { data: progressData, error: progressError } = await supabase
                .from('user_talcoin_data')
                .select('talcoin_level, overall_clicks')
                .eq('user_id', userId)
                .single()

            if (progressError) throw progressError

            // Fetch current level requirements
            const { data: currentLevel, error: levelError } = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', progressData.talcoin_level)
                .single()

            if (levelError) throw levelError

            // Calculate clicks to next level
            const clicksToNextLevel = currentLevel.clicks_to_next_level - progressData.overall_clicks

            return {
                coinLevel: progressData.talcoin_level,
                clicksToNextLevel: clicksToNextLevel,
                totalClicks: progressData.overall_clicks,
                talCoinAmount: userData.talcoin
            }
        } catch (error: any) {
            console.error('Detailed error:', error)
            throw new Error(`Failed to initialize user data: ${error.message || JSON.stringify(error)}`)
        }
    }

    /**
     * Process a coin click
     */
    static async processClick(userId: string): Promise<ClickResponse> {
        try {
            // Fetch current progression data
            const { data: progressData, error: progressError } = await supabase
                .from('user_talcoin_data')
                .select('talcoin_level, overall_clicks')
                .eq('user_id', userId)
                .single()

            if (progressError) throw progressError

            // Calculate new values
            const newOverallClicks = progressData.overall_clicks + 1
            let newLevel = progressData.talcoin_level
            let leveledUp = false

            // Check if user leveled up
            const { data: currentLevel, error: levelError } = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', progressData.talcoin_level)
                .single()

            if (levelError) throw levelError

            // If reached clicks requirement, level up
            if (newOverallClicks >= currentLevel.clicks_to_next_level) {
                newLevel = progressData.talcoin_level + 1
                leveledUp = true
            }

            // Update user_talcoin_data (clicks and level)
            const { error: updateProgressError } = await supabase
                .from('user_talcoin_data')
                .update({
                    overall_clicks: newOverallClicks,
                    talcoin_level: newLevel
                })
                .eq('user_id', userId)

            if (updateProgressError) throw updateProgressError

            // Fetch current talcoin amount
            const { data: userData, error: fetchError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single()

            if (fetchError) throw fetchError

            const newTalcoinAmount = userData.talcoin + 1

            // Update user_data (increment talcoin by 1)
            const { error: updateTalcoinError } = await supabase
                .from('user_data')
                .update({
                    talcoin: newTalcoinAmount
                })
                .eq('user_id', userId)

            if (updateTalcoinError) throw updateTalcoinError

            // Fetch new level info for response
            const { data: newLevelData } = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', newLevel)
                .single()

            return {
                coinLevel: newLevel,
                clicksToNextLevel: newLevelData ? newLevelData.clicks_to_next_level - newOverallClicks : 0,
                totalClicks: newOverallClicks,
                talCoinAmount: newTalcoinAmount,
                leveledUp: leveledUp
            }
        } catch (error: any) {
            console.error('Detailed click error:', error)
            throw new Error(`Failed to process click: ${error.message || JSON.stringify(error)}`)
        }
    }
}