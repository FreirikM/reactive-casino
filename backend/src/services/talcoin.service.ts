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

export class TalcoinService {
    /**
     * Initialize user TalCoin data if it doesn't exist
     *
     */
    static async initializeUserData(userId: string): Promise<{ initialized: boolean }> {
        try {
            // Kontrolli kas user_data eksisteerib
            const {data: userData} = await supabase
                .from('user_data')
                .select('user_id')
                .eq('user_id', userId)
                .single()

            // Loo kui puudub
            if (!userData) {
                const {error: insertError} = await supabase
                    .from('user_data')
                    .insert({
                        user_id: userId,
                        talcoin: 0
                    })

                if (insertError) throw insertError
            }

            // Kontrolli kas user_talcoin_data eksisteerib
            const {data: talcoinData} = await supabase
                .from('user_talcoin_data')
                .select('user_id')
                .eq('user_id', userId)
                .single()

            // Loo kui puudub
            if (!talcoinData) {
                const {error: insertError} = await supabase
                    .from('user_talcoin_data')
                    .insert({
                        user_id: userId,
                        talcoin_level: 1,
                        overall_clicks: 0
                    })

                if (insertError) throw insertError
            }

            return {initialized: !userData || !talcoinData}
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
            /**
             * PÄRING 1: Loe kasutaja TalCoin kogus
             *
             * user_data tabelis on talcoin summa
             */
            const {data: userData, error: userDataError} = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single()

            if (userDataError) throw userDataError

            /**
             * PÄRING 2: Loe kasutaja progressi andmed
             *
             * user_talcoin_data tabelis on level ja clicks
             */
            const {data: progressData, error: progressError} = await supabase
                .from('user_talcoin_data')
                .select('talcoin_level, overall_clicks')
                .eq('user_id', userId)
                .single()

            if (progressError) throw progressError

            /**
             * PÄRING 3: Loe praeguse taseme nõuded
             *
             * talcoin_levels tabelis on info, mitu klikki järgmise tasemeni vaja
             */
            const {data: currentLevel, error: levelError} = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', progressData.talcoin_level)
                .single()

            if (levelError) throw levelError

            // Arvuta klikke järgmise tasemeni
            const clicksToNextLevel = currentLevel.clicks_to_next_level - progressData.overall_clicks

            return {
                coinLevel: progressData.talcoin_level,
                clicksToNextLevel: clicksToNextLevel,
                totalClicks: progressData.overall_clicks,
                talCoinAmount: userData.talcoin
            }
        } catch (error: any) {
            console.error('Detailed error:', error)
            throw new Error(`Failed to get user stats: ${error.message || JSON.stringify(error)}`)
        }
    }

    static async processClick(userId: string): Promise<ClickResponse> {
        try {

            // Esiteks loe praegused andmed, et teada level'it
            const {data: currentProgress, error: fetchError} = await supabase
                .from('user_talcoin_data')
                .select('talcoin_level, overall_clicks')
                .eq('user_id', userId)
                .single()

            if (fetchError) throw fetchError

            // Arvuta uued väärtused
            const newOverallClicks = currentProgress.overall_clicks + 1
            let newLevel = currentProgress.talcoin_level
            let leveledUp = false

            /**
             * Kontrolli, kas kasutaja jõudis uuele tasemele
             *
             * Loeme level info AINULT praeguse taseme jaoks.
             * Kui level up juhtub, siis loeme ka järgmise taseme info.
             */
            const {data: currentLevelInfo, error: levelError} = await supabase
                .from('talcoin_levels')
                .select('clicks_to_next_level')
                .eq('level', currentProgress.talcoin_level)
                .single()

            if (levelError) throw levelError

            // Kas jõudsime järgmise tasemeni?
            if (newOverallClicks >= currentLevelInfo.clicks_to_next_level) {
                newLevel = currentProgress.talcoin_level + 1
                leveledUp = true
            }

            const [progressUpdate, talcoinUpdate] = await Promise.all([
                // Uuenda progressi (clicks + level)
                supabase
                    .from('user_talcoin_data')
                    .update({
                        overall_clicks: newOverallClicks,
                        talcoin_level: newLevel
                    })
                    .eq('user_id', userId)
                    .select()
                    .single(),

                // Uuenda TalCoin kogust (increment by 1)
                // Kasutame RPC funktsiooni, et vältida race condition'it
                supabase.rpc('increment_talcoin', {
                    user_id_param: userId,
                    amount: 1
                })
            ])

            if (progressUpdate.error) throw progressUpdate.error
            if (talcoinUpdate.error) throw talcoinUpdate.error

            /**
             * PÄRING 3: Loe uue taseme info
             *
             * Seda vajame ainult vastuse koostamiseks.
             * Kui level up ei juhtunud, kasutame juba olemasolevat infot.
             */
            let clicksToNextLevel: number

            if (leveledUp) {
                // Level up juhtus - loe uue taseme info
                const {data: newLevelInfo, error: newLevelError} = await supabase
                    .from('talcoin_levels')
                    .select('clicks_to_next_level')
                    .eq('level', newLevel)
                    .single()

                if (newLevelError) throw newLevelError
                clicksToNextLevel = newLevelInfo.clicks_to_next_level - newOverallClicks
            } else {
                // Level ei muutunud - kasuta olemasolevat infot
                clicksToNextLevel = currentLevelInfo.clicks_to_next_level - newOverallClicks
            }

            /**
             * Loe uuendatud TalCoin kogus
             *
             * Kuna kasutasime RPC funktsiooni, peame lugema uue väärtuse
             */
            const {data: updatedUserData, error: userDataError} = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single()

            if (userDataError) throw userDataError

            /**
             * Tagasta vastus koos kõigi uuendatud andmetega
             */
            return {
                coinLevel: newLevel,
                clicksToNextLevel: clicksToNextLevel,
                totalClicks: newOverallClicks,
                talCoinAmount: updatedUserData.talcoin,
                leveledUp: leveledUp
            }
        } catch (error: any) {
            console.error('Detailed click error:', error)
            throw new Error(`Failed to process click: ${error.message || JSON.stringify(error)}`)
        }
    }
}