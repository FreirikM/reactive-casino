/**
 * User Service
 * 
 * Unified kasutaja andmete haldamine
 * Kõik kasutaja andmed ühe päringuga!
 */

import { supabase } from '../lib/supabase.js'
import { UserData, UserProfile, TalCoinData, UpgradeStats, GameStats, AllGameStats } from '../types/user.types.js'
import { UpgradeService } from './upgrade.service.js'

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
                blackjackStats,
                slotsStats,
                rouletteStats,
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
                
                // 5. Blackjack statistika
                this.getBlackjackStats(userId),
                
                // 6. Slots statistika
                this.getSlotsStats(userId),

                // 7. Roulette statistika
                this.getRouletteStats(userId),
                
                // 8. Current level info (for clicksToNextLevel calculation)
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

            // Ehita mängude statistika objekt
            const gameStats: AllGameStats = {
                blackjack: blackjackStats,
                slots: slotsStats,
                roulette: rouletteStats
            }

            // UNIFIED USER DATA - Kõik ühes objektis!
            const userData: UserData = {
                profile: userProfile.data as UserProfile,
                talcoin: talcoinData,
                upgrades: upgradeStats,
                gameStats: gameStats
            }

            return userData

        } catch (error: any) {
            console.error('Get full user data error:', error)
            throw new Error(`Failed to get user data: ${error.message}`)
        }
    }

    /**
     * Hangi Blackjack statistika
     */
    private static async getBlackjackStats(userId: string): Promise<GameStats> {
        try {
            // Hangi kõik blackjack mängud
            const { data: games, error } = await supabase
                .from('blackjack_log')
                .select('winnings, game_status')
                .eq('user_id', userId)

            if (error) throw error

            if (!games || games.length === 0) {
                return {
                    totalGames: 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                }
            }

            // Arvuta statistika
            const totalGames = games.length
            const totalWins = games.filter(g => g.winnings > 0).length
            const biggestWin = Math.max(...games.map(g => g.winnings), 0)
            const totalCoinsWon = games.reduce((sum, g) => sum + g.winnings, 0)

            return {
                totalGames,
                totalWins,
                biggestWin,
                totalCoinsWon
            }
        } catch (error: any) {
            console.error('Get blackjack stats error:', error)
            // Tagasta vaikeväärtused vea korral
            return {
                totalGames: 0,
                totalWins: 0,
                biggestWin: 0,
                totalCoinsWon: 0
            }
        }
    }

    /**
     * Hangi Slots statistika
     */
    private static async getSlotsStats(userId: string): Promise<GameStats> {
        try {
            // Hangi kõik slots mängud
            const { data: games, error } = await supabase
                .from('slots_log')
                .select('winnings')
                .eq('user_id', userId)

            if (error) throw error

            if (!games || games.length === 0) {
                return {
                    totalGames: 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                }
            }

            // Arvuta statistika
            const totalGames = games.length
            const totalWins = games.filter(g => g.winnings > 0).length
            const biggestWin = Math.max(...games.map(g => g.winnings), 0)
            const totalCoinsWon = games.reduce((sum, g) => sum + g.winnings, 0)

            return {
                totalGames,
                totalWins,
                biggestWin,
                totalCoinsWon
            }
        } catch (error: any) {
            console.error('Get slots stats error:', error)
            // Tagasta vaikeväärtused vea korral
            return {
                totalGames: 0,
                totalWins: 0,
                biggestWin: 0,
                totalCoinsWon: 0
            }
        }
    }

    /**
     * Hangi Roulette statistika
     */
    private static async getRouletteStats(userId: string): Promise<GameStats> {
        try {
            // Hangi kõik roulette mängud
            const { data: games, error } = await supabase
                .from('roulette_log')
                .select('winnings, game_status')
                .eq('user_id', userId)

            if (error) throw error

            if (!games || games.length === 0) {
                return {
                    totalGames: 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                }
            }

            // Arvuta statistika
            const totalGames = games.length
            const totalWins = games.filter(g => g.game_status === 'win').length
            const biggestWin = Math.max(...games.map(g => g.winnings), 0)
            const totalCoinsWon = games.reduce((sum, g) => sum + (g.winnings || 0), 0)

            return {
                totalGames,
                totalWins,
                biggestWin,
                totalCoinsWon
            }
        } catch (error: any) {
            console.error('Get roulette stats error:', error)
            // Tagasta vaikeväärtused vea korral
            return {
                totalGames: 0,
                totalWins: 0,
                biggestWin: 0,
                totalCoinsWon: 0
            }
        }
    }
}

