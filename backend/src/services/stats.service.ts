/**
 * Statistika Teenus
 * 
 * Haldab kasutajate mängustatistikat ja edetabeli andmeid.
 * Uuendab statistikat inkrementaalselt pärast iga mängu.
 */

import { supabase } from '../lib/supabase.js'

// Mängu statistika delta tüüp (tagastatakse frontendile)
export interface GameStatsDelta {
    totalGames: number      // Alati +1
    totalWins: number       // +1 kui võit, muidu 0
    winAmount: number       // Võidetud summa (frontendile biggestWin arvutamiseks)
    coinsWon: number        // Neto võit (võit - panus, kui positiivne)
}

export class StatsService {
    /**
     * Uuenda statistikat pärast mängu
     * Kutsutakse välja mängude poolt (Rulett, Blackjack, Slots)
     * 
     * @param userId - Kasutaja ID
     * @param gameName - Mängu nimi ('blackjack', 'roulette' või 'slots')
     * @param isWin - Kas mäng võideti
     * @param winAmount - Võidetud summa (0 kui kaotus)
     * @returns GameStatsDelta - statistika muutused frontendile
     */
    static async updateGameStats(
        userId: string, 
        gameName: 'blackjack' | 'roulette' | 'slots',
        isWin: boolean,
        winAmount: number
    ): Promise<GameStatsDelta> {
        // Statistika delta frontendile
        const statsDelta: GameStatsDelta = {
            totalGames: 1,
            totalWins: isWin ? 1 : 0,
            winAmount: winAmount,
            coinsWon: isWin ? winAmount : 0
        }

        try {
            // Loo kasutajale statistika rida kui puudub
            // Sisaldab nüüd ka mängu-spetsiifilisi võitude ja suurimate võitude välju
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
                        games_slots: 0,
                        // Mängu-spetsiifilised võidud
                        wins_blackjack: 0,
                        wins_roulette: 0,
                        wins_slots: 0,
                        // Mängu-spetsiifilised suurimad võidud
                        biggest_win_blackjack: 0,
                        biggest_win_roulette: 0,
                        biggest_win_slots: 0,
                        // Mängu-spetsiifilised kokku võidetud mündid
                        coins_won_blackjack: 0,
                        coins_won_roulette: 0,
                        coins_won_slots: 0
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
                return statsDelta
            }

            // Arvuta uued väärtused (üldised)
            const newTotalGames = currentStats.total_games_played + 1
            const newTotalWins = isWin ? currentStats.total_wins + 1 : currentStats.total_wins
            const newTotalCoinsWon = isWin ? Number(currentStats.total_coins_won) + winAmount : Number(currentStats.total_coins_won)
            const newBiggestWin = Math.max(Number(currentStats.biggest_win), winAmount)

            // Uuenda mängu-spetsiifilisi loendureid
            const newGameCounts = {
                blackjack: (currentStats.games_blackjack || 0) + (gameName === 'blackjack' ? 1 : 0),
                roulette: (currentStats.games_roulette || 0) + (gameName === 'roulette' ? 1 : 0),
                slots: (currentStats.games_slots || 0) + (gameName === 'slots' ? 1 : 0)
            }

            // Uuenda mängu-spetsiifilisi võite
            const newWinCounts = {
                blackjack: (currentStats.wins_blackjack || 0) + (gameName === 'blackjack' && isWin ? 1 : 0),
                roulette: (currentStats.wins_roulette || 0) + (gameName === 'roulette' && isWin ? 1 : 0),
                slots: (currentStats.wins_slots || 0) + (gameName === 'slots' && isWin ? 1 : 0)
            }

            // Uuenda mängu-spetsiifilisi suurimaid võite
            const newBiggestWins = {
                blackjack: gameName === 'blackjack' 
                    ? Math.max(Number(currentStats.biggest_win_blackjack || 0), winAmount) 
                    : Number(currentStats.biggest_win_blackjack || 0),
                roulette: gameName === 'roulette' 
                    ? Math.max(Number(currentStats.biggest_win_roulette || 0), winAmount) 
                    : Number(currentStats.biggest_win_roulette || 0),
                slots: gameName === 'slots' 
                    ? Math.max(Number(currentStats.biggest_win_slots || 0), winAmount) 
                    : Number(currentStats.biggest_win_slots || 0)
            }

            // Uuenda mängu-spetsiifilisi kokku võidetud münte
            const newCoinsWon = {
                blackjack: (currentStats.coins_won_blackjack || 0) + (gameName === 'blackjack' && isWin ? winAmount : 0),
                roulette: (currentStats.coins_won_roulette || 0) + (gameName === 'roulette' && isWin ? winAmount : 0),
                slots: (currentStats.coins_won_slots || 0) + (gameName === 'slots' && isWin ? winAmount : 0)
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
                    // Üldised väljad
                    total_games_played: newTotalGames,
                    total_wins: newTotalWins,
                    total_coins_won: newTotalCoinsWon,
                    biggest_win: newBiggestWin,
                    most_played_game: mostPlayedGame,
                    // Mängude arv
                    games_blackjack: newGameCounts.blackjack,
                    games_roulette: newGameCounts.roulette,
                    games_slots: newGameCounts.slots,
                    // Mängude võidud
                    wins_blackjack: newWinCounts.blackjack,
                    wins_roulette: newWinCounts.roulette,
                    wins_slots: newWinCounts.slots,
                    // Mängude suurimad võidud
                    biggest_win_blackjack: newBiggestWins.blackjack,
                    biggest_win_roulette: newBiggestWins.roulette,
                    biggest_win_slots: newBiggestWins.slots,
                    // Mängude kokku võidetud mündid
                    coins_won_blackjack: newCoinsWon.blackjack,
                    coins_won_roulette: newCoinsWon.roulette,
                    coins_won_slots: newCoinsWon.slots,
                    // Viimane uuendus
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

        return statsDelta
    }

    /**
     * Hangi kasutaja statistika
     * Tagastab kõik statistika väljad, sealhulgas mängu-spetsiifilised
     */
    static async getUserStats(userId: string) {
        // Vaikimisi statistika objekt
        const defaultStats = {
            total_games_played: 0,
            total_wins: 0,
            total_coins_won: 0,
            biggest_win: 0,
            most_played_game: '-',
            games_blackjack: 0,
            games_roulette: 0,
            games_slots: 0,
            // Mängu-spetsiifilised võidud
            wins_blackjack: 0,
            wins_roulette: 0,
            wins_slots: 0,
            // Mängu-spetsiifilised suurimad võidud
            biggest_win_blackjack: 0,
            biggest_win_roulette: 0,
            biggest_win_slots: 0,
            // Mängu-spetsiifilised kokku võidetud mündid
            coins_won_blackjack: 0,
            coins_won_roulette: 0,
            coins_won_slots: 0
        }

        try {
            const { data, error } = await supabase
                .from('user_statistics')
                .select('*')
                .eq('user_id', userId)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    // Kasutajal pole veel statistikat
                    return defaultStats
                }
                throw error
            }

            // Tagasta andmed, täites puuduvad väljad vaikeväärtustega
            return {
                ...defaultStats,
                ...data,
                // Veendu, et numbrilised väljad on numbrid
                total_games_played: Number(data.total_games_played) || 0,
                total_wins: Number(data.total_wins) || 0,
                total_coins_won: Number(data.total_coins_won) || 0,
                biggest_win: Number(data.biggest_win) || 0,
                games_blackjack: Number(data.games_blackjack) || 0,
                games_roulette: Number(data.games_roulette) || 0,
                games_slots: Number(data.games_slots) || 0,
                wins_blackjack: Number(data.wins_blackjack) || 0,
                wins_roulette: Number(data.wins_roulette) || 0,
                wins_slots: Number(data.wins_slots) || 0,
                biggest_win_blackjack: Number(data.biggest_win_blackjack) || 0,
                biggest_win_roulette: Number(data.biggest_win_roulette) || 0,
                biggest_win_slots: Number(data.biggest_win_slots) || 0,
                coins_won_blackjack: Number(data.coins_won_blackjack) || 0,
                coins_won_roulette: Number(data.coins_won_roulette) || 0,
                coins_won_slots: Number(data.coins_won_slots) || 0
            }
        } catch (error: any) {
            console.error('Get user stats error:', error)
            return defaultStats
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
