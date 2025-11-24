/**
 * Statistics Service
 * 
 * Handles incremental updates to user_statistics table.
 * This service updates pre-calculated stats after each game.
 */

import { supabase } from '../lib/supabase.js'

export class StatsService {
    /**
     * Update statistics after a game is played
     * This is called by game services (Roulette, Blackjack, Slots)
     * 
     * @param userId - User ID
     * @param gameName - Game name ('blackjack', 'roulette', or 'slots')
     * @param isWin - Whether the game was won
     * @param winAmount - Amount won (0 if loss)
     */
    static async updateGameStats(
        userId: string, 
        gameName: 'blackjack' | 'roulette' | 'slots',
        isWin: boolean,
        winAmount: number
    ): Promise<void> {
        try {
            // 1. Ensure the user has a stats row (create if doesn't exist)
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

            // 2. Get current stats
            const { data: currentStats, error: fetchError } = await supabase
                .from('user_statistics')
                .select('*')
                .eq('user_id', userId)
                .single()

            if (fetchError || !currentStats) {
                console.error('Error fetching current stats:', fetchError)
                return
            }

            // 3. Calculate new values
            const newTotalGames = currentStats.total_games_played + 1
            const newTotalWins = isWin ? currentStats.total_wins + 1 : currentStats.total_wins
            const newTotalCoinsWon = isWin ? Number(currentStats.total_coins_won) + winAmount : Number(currentStats.total_coins_won)
            const newBiggestWin = Math.max(Number(currentStats.biggest_win), winAmount)

            // Update game-specific counter
            const newGameCounts = {
                blackjack: currentStats.games_blackjack + (gameName === 'blackjack' ? 1 : 0),
                roulette: currentStats.games_roulette + (gameName === 'roulette' ? 1 : 0),
                slots: currentStats.games_slots + (gameName === 'slots' ? 1 : 0)
            }

            // Calculate most played game
            let mostPlayedGame = '-'
            if (newGameCounts.blackjack >= newGameCounts.roulette && newGameCounts.blackjack >= newGameCounts.slots && newGameCounts.blackjack > 0) {
                mostPlayedGame = 'Blackjack'
            } else if (newGameCounts.roulette >= newGameCounts.blackjack && newGameCounts.roulette >= newGameCounts.slots && newGameCounts.roulette > 0) {
                mostPlayedGame = 'Rulett'
            } else if (newGameCounts.slots > 0) {
                mostPlayedGame = 'Slots'
            }

            // 4. Update the stats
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
            // Don't throw - stats update failure shouldn't break the game
        }
    }

    /**
     * Get user statistics from the pre-calculated table
     * Much faster than scanning game logs
     */
    static async getUserStats(userId: string) {
        try {
            const { data, error } = await supabase
                .from('user_statistics')
                .select('*')
                .eq('user_id', userId)
                .single()

            if (error) {
                // If no stats exist yet, return defaults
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
}

