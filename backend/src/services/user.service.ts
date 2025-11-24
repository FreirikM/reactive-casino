/**
 * User Service
 * 
 * Unified kasutaja andmete haldamine
 * Kõik kasutaja andmed ühe päringuga!
 */

import { supabase } from '../lib/supabase.js'
import { UserData, UserProfile, TalCoinData, UpgradeStats, GameStats, AllGameStats, AggregatedStats } from '../types/user.types.js'
import { UpgradeService } from './upgrade.service.js'
import { StatsService } from './stats.service.js'

export class UserService {
    /**
     * Hangi KÕIK kasutaja andmed ühe korraga
     * OPTIMEERITUD: Paralleelsed päringud, üks vastus
     */
    static async getFullUserData(userId: string): Promise<UserData> {
        try {
            // PARALLEELSED PÄRINGUD - Kõik korraga!
            const [
                userProfile,
                userDataRow,
                talcoinProgressRow,
                upgradeStats,
                userStats,
                currentLevel
            ] = await Promise.all([
                // 1. Kasutaja profiil
                supabase
                    .from('users')
                    .select('id, username, first_name, last_name, email, phone_number, created_at, last_login')
                    .eq('id', userId)
                    .single(),
                
                // 2. TalCoin saldo
                supabase
                    .from('user_data')
                    .select('talcoin')
                    .eq('user_id', userId)
                    .maybeSingle(),
                
                // 3. TalCoin progress (level, clicks)
                supabase
                    .from('user_talcoin_data')
                    .select('talcoin_level, overall_clicks')
                    .eq('user_id', userId)
                    .maybeSingle(),
                
                // 4. Upgrade stats
                UpgradeService.getUserUpgradeStats(userId),
                
                // 5. User statistics (pre-calculated, fast!)
                StatsService.getUserStats(userId),
                
                // 6. Current level info (for clicksToNextLevel calculation)
                supabase
                    .from('user_talcoin_data')
                    .select('talcoin_level')
                    .eq('user_id', userId)
                    .maybeSingle()
                    .then(async (result) => {
                        if (result.data) {
                            const levelInfo = await supabase
                                .from('talcoin_levels')
                                .select('clicks_to_next_level')
                                .eq('level', result.data.talcoin_level)
                                .single()
                            return levelInfo.data
                        }
                        return null
                    })
            ])

            // Kontrolli vigu
            if (userProfile.error) throw userProfile.error

            // Ehita TalCoin objekt
            const talcoinData: TalCoinData = {
                amount: userDataRow.data?.talcoin ?? 0,
                level: talcoinProgressRow.data?.talcoin_level ?? 1,
                totalClicks: talcoinProgressRow.data?.overall_clicks ?? 0,
                clicksToNextLevel: currentLevel 
                    ? Math.max(0, currentLevel.clicks_to_next_level - (talcoinProgressRow.data?.overall_clicks ?? 0))
                    : 10
            }

            // Ehita mängude statistika objekt (per-game counts only)
            const gameStats: AllGameStats = {
                blackjack: {
                    totalGames: userStats.games_blackjack || 0,
                    totalWins: 0,  // Not tracked per-game anymore
                    biggestWin: 0,  // Not tracked per-game anymore
                    totalCoinsWon: 0  // Not tracked per-game anymore
                },
                slots: {
                    totalGames: userStats.games_slots || 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                },
                roulette: {
                    totalGames: userStats.games_roulette || 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                }
            }

            // Agregeeritud statistika (totals across all games)
            const aggregatedStats: AggregatedStats = {
                totalWins: userStats.total_wins || 0,
                totalCoinsWon: Number(userStats.total_coins_won) || 0,
                biggestWin: Number(userStats.biggest_win) || 0,
                mostPlayedGame: userStats.most_played_game || '-'
            }

            // UNIFIED USER DATA - Kõik ühes objektis!
            const userData: UserData = {
                profile: userProfile.data as UserProfile,
                talcoin: talcoinData,
                upgrades: upgradeStats,
                gameStats: gameStats,
                aggregatedStats: aggregatedStats
            }

            return userData

        } catch (error: any) {
            console.error('Get full user data error:', error)
            throw new Error(`Failed to get user data: ${error.message}`)
        }
    }

}

