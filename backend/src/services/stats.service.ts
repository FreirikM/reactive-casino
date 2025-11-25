/**
 * Statistika Teenus
 * 
 * Haldab kasutajate mängustatistikat ja edetabeli andmeid
 */

import { supabase } from '../lib/supabase.js'

export class StatsService {
    /**
     * Uuenda statistikat pärast mängu
     * Kutsutakse välja mängude poolt (Rulett, Blackjack, Slots)
     * 
     * @param userId - Kasutaja ID
     * @param gameName - Mängu nimi ('blackjack', 'roulette' või 'slots')
     * @param isWin - Kas mäng võideti
     * @param winAmount - Võidetud summa (0 kui kaotus)
     */
    static async updateGameStats(
        userId: string, 
        gameName: 'blackjack' | 'roulette' | 'slots',
        isWin: boolean,
        winAmount: number
    ): Promise<void> {
        try {
            // Loo kasutajale statistika rida kui puudub
            await supabase
                .from('user_statistics')
                .upsert(
                    { 
                        user_id: userId,
                        total_games_played: 0,
                        total_wins: 0,
                        total_coins_won: 0,
                        biggest_win: 0,
                        most_played_game: '-',
                        games_blackjack: 0,
                        games_roulette: 0,
                        games_slots: 0
                    },
                    { onConflict: 'user_id', ignoreDuplicates: true }
                )

            // Loe praegune statistika
            const { data: currentStats, error: fetchError } = await supabase
                .from('user_statistics')
                .select('*')
                .eq('user_id', userId)
                .single()

            if (fetchError || !currentStats) {
                console.error('Error fetching current stats:', fetchError)
                return
            }

            // Arvuta uued väärtused
            const newTotalGames = currentStats.total_games_played + 1
            const newTotalWins = isWin ? currentStats.total_wins + 1 : currentStats.total_wins
            const newTotalCoinsWon = isWin ? Number(currentStats.total_coins_won) + winAmount : Number(currentStats.total_coins_won)
            const newBiggestWin = Math.max(Number(currentStats.biggest_win), winAmount)

            // Uuenda mängu-spetsiifilisi loendureid
            const newGameCounts = {
                blackjack: currentStats.games_blackjack + (gameName === 'blackjack' ? 1 : 0),
                roulette: currentStats.games_roulette + (gameName === 'roulette' ? 1 : 0),
                slots: currentStats.games_slots + (gameName === 'slots' ? 1 : 0)
            }

            // Arvuta enim mängitud mäng
            let mostPlayedGame = '-'
            if (newGameCounts.blackjack >= newGameCounts.roulette && newGameCounts.blackjack >= newGameCounts.slots && newGameCounts.blackjack > 0) {
                mostPlayedGame = 'Blackjack'
            } else if (newGameCounts.roulette >= newGameCounts.blackjack && newGameCounts.roulette >= newGameCounts.slots && newGameCounts.roulette > 0) {
                mostPlayedGame = 'Rulett'
            } else if (newGameCounts.slots > 0) {
                mostPlayedGame = 'Slots'
            }

            // Salvesta uuendatud statistika
            const { error: updateError } = await supabase
                .from('user_statistics')
                .update({
                    total_games_played: newTotalGames,
                    total_wins: newTotalWins,
                    total_coins_won: newTotalCoinsWon,
                    biggest_win: newBiggestWin,
                    most_played_game: mostPlayedGame,
                    games_blackjack: newGameCounts.blackjack,
                    games_roulette: newGameCounts.roulette,
                    games_slots: newGameCounts.slots,
                    last_updated: new Date().toISOString()
                })
                .eq('user_id', userId)

            if (updateError) {
                console.error('Error updating stats:', updateError)
            } else {
                console.log(`✅ Stats updated for user ${userId}: ${gameName}, win: ${isWin}, amount: ${winAmount}`)
            }

        } catch (error: any) {
            console.error('Update game stats error:', error)
        }
    }

    /**
     * Hangi kasutaja statistika
     */
    static async getUserStats(userId: string) {
        try {
            const { data, error } = await supabase
                .from('user_statistics')
                .select('*')
                .eq('user_id', userId)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    return {
                        total_games_played: 0,
                        total_wins: 0,
                        total_coins_won: 0,
                        biggest_win: 0,
                        most_played_game: '-',
                        games_blackjack: 0,
                        games_roulette: 0,
                        games_slots: 0
                    }
                }
                throw error
            }

            return data
        } catch (error: any) {
            console.error('Get user stats error:', error)
            return {
                total_games_played: 0,
                total_wins: 0,
                total_coins_won: 0,
                biggest_win: 0,
                most_played_game: '-',
                games_blackjack: 0,
                games_roulette: 0,
                games_slots: 0
            }
        }
    }

    /**
     * Hangi edetabeli andmed kõigi kasutajate kohta
     */
    static async getLeaderboardStats() {
        try {
            console.log('Fetching leaderboard data...')
            
            // Hangi andmed kõigist vajalikest tabelitest paralleelselt
            const [usersResult, statsResult, talcoinResult] = await Promise.all([
                supabase.from('users').select('id, username'),
                supabase.from('user_statistics').select('user_id, biggest_win, total_games_played'),
                supabase.from('user_data').select('user_id, talcoin')
            ])

            if (usersResult.error) throw usersResult.error
            if (statsResult.error) console.warn('Error fetching stats:', statsResult.error)
            if (talcoinResult.error) console.warn('Error fetching talcoins:', talcoinResult.error)

            const users = usersResult.data || []
            const stats = statsResult.data || []
            const talcoins = talcoinResult.data || []

            // Loo kiireks otsimiseks Map objektid
            const statsMap = new Map(stats.map(s => [s.user_id, s]))
            const talcoinMap = new Map(talcoins.map(t => [t.user_id, t]))

            // Ühenda andmed
            const leaderboard = users.map(user => {
                const userStats = statsMap.get(user.id)
                const userTalcoin = talcoinMap.get(user.id)

                return {
                    id: user.id,
                    username: user.username || 'Anonymous',
                    biggestWin: userStats?.biggest_win || 0,
                    totalGamesPlayed: userStats?.total_games_played || 0,
                    talcoins: userTalcoin?.talcoin || 0
                }
            })
            
            return leaderboard
        } catch (error: any) {
            console.error('Get leaderboard stats error:', error)
            return []
        }
    }
}
