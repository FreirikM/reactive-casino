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
     * PARANDATUD: Kasutab upsert ja service_role õigusi
     */
    static async initializeUserData(userId: string): Promise<{ initialized: boolean, stats: TalcoinStats }> {
        try {
            let initialized = false

            // PARANDATUD: Kasuta UPSERT (insert + update) et vältida RLS konflikte
            // Service role key peaks RLS'i ignoreerima, aga mõnikord on vaja eksplitsiitset loogikad
            
            // Loo/uuenda user_data (talcoin balance)
            const {data: userData, error: userDataError} = await supabase
                .from('user_data')
                .upsert(
                    { user_id: userId, talcoin: 0 },
                    { 
                        onConflict: 'user_id',
                        ignoreDuplicates: true  // Kui rida eksisteerib, ära uuenda
                    }
                )
                .select()
                .maybeSingle()

            if (userDataError && userDataError.code !== '23505') {  // 23505 = unique violation (OK)
                console.error('user_data upsert error:', userDataError)
                throw userDataError
            }

            // Loo/uuenda user_talcoin_data (level, clicks)
            const {data: talcoinData, error: talcoinDataError} = await supabase
                .from('user_talcoin_data')
                .upsert(
                    { 
                        user_id: userId, 
                        talcoin_level: 1, 
                        overall_clicks: 0 
                    },
                    { 
                        onConflict: 'user_id',
                        ignoreDuplicates: true  // Kui rida eksisteerib, ära uuenda
                    }
                )
                .select()
                .maybeSingle()

            if (talcoinDataError && talcoinDataError.code !== '23505') {
                console.error('user_talcoin_data upsert error:', talcoinDataError)
                throw talcoinDataError
            }

            initialized = !userData || !talcoinData

            // Hangi statistika (nüüd on andmed kindlasti olemas)
            const stats = await this.getUserStats(userId)

            return { initialized, stats }
        } catch (error: any) {
            console.error('Detailed initialization error:', error)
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

            // Kui kasutajal pole user_talcoin_data kirjet, loo see UPSERT'iga
            let progressData = currentProgress.data
            if (!progressData) {
                // PARANDATUD: Kasuta UPSERT et vältida RLS konflikte
                const { data: newData, error: insertError } = await supabase
                    .from('user_talcoin_data')
                    .upsert(
                        {
                            user_id: userId,
                            talcoin_level: 1,
                            overall_clicks: 0
                        },
                        {
                            onConflict: 'user_id',
                            ignoreDuplicates: false  // Kui eksisteerib, tagasta olemasolev
                        }
                    )
                    .select()
                    .maybeSingle()
                
                if (insertError && insertError.code !== '23505') throw insertError

                // Alusta esimesest klikist
                progressData = newData || {
                    talcoin_level: 1,
                    overall_clicks: 0
                }
            }

            // TypeScript null check - progressData on nüüd kindlasti määratud
            if (!progressData) {
                throw new Error('Failed to initialize user_talcoin_data')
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
            let currentLevel = currentLevelInfo.data.find(l => l.level === progressData!.talcoin_level)
            
            if (!currentLevel) {
                // Kasutaja on jõudnud max levelini - kasuta viimast level'it
                const maxLevel = currentLevelInfo.data[currentLevelInfo.data.length - 1]
                if (!maxLevel) throw new Error('No levels found in talcoin_levels table')
                
                console.log(`⚠️ User ${userId} reached beyond max level (${progressData!.talcoin_level}), capping at ${maxLevel.level}`)
                
                // Cap kasutaja level'it max level'ile
                progressData!.talcoin_level = maxLevel.level
                newLevel = maxLevel.level
                currentLevel = maxLevel
            }

            // Kas jõudsime järgmise tasemeni? (ainult kui pole juba max level'il)
            if (currentLevel && newOverallClicks >= currentLevel.clicks_to_next_level) {
                const nextLevel = currentLevelInfo.data.find(l => l.level === progressData!.talcoin_level + 1)
                if (nextLevel) {
                    newLevel = progressData.talcoin_level + 1
                    leveledUp = true
                } else {
                    // Jõudis max levelini
                    console.log(`🏆 User ${userId} reached MAX LEVEL ${progressData!.talcoin_level}!`)
                }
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