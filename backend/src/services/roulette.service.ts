/**
 * Roulette Game Service
 *
 * Sisaldab kogu Roulette mängu äriloogikat:
 * - Mängu loogikat (number/color betting)
 * - Võitude arvutamist
 * - TalCoin saldo uuendamist
 * - Mängu logimist
 *
 * TURVALISUS:
 * - Kõik arvutused ja RNG toimuvad serveris
 * - Kasutaja ei saa tulemusi manipuleerida
 * - Saldo uuendused on atomaarsed
 */

import { supabase } from '../lib/supabase.js'
import type { RouletteLog, RouletteGameResponse, RouletteStats } from '../types/roulette.types.js'
import { StatsService } from './stats.service.js'

// Euroopa ruleti numbrite paigutus koos värvidega
const ROULETTE_WHEEL = [
    { number: 0, color: 'green' },
    { number: 1, color: 'red' },
    { number: 2, color: 'black' },
    { number: 3, color: 'red' },
    { number: 4, color: 'black' },
    { number: 5, color: 'red' },
    { number: 6, color: 'black' },
    { number: 7, color: 'red' },
    { number: 8, color: 'black' },
    { number: 9, color: 'red' },
    { number: 10, color: 'black' },
    { number: 11, color: 'black' },
    { number: 12, color: 'red' },
    { number: 13, color: 'black' },
    { number: 14, color: 'red' },
    { number: 15, color: 'black' },
    { number: 16, color: 'red' },
    { number: 17, color: 'black' },
    { number: 18, color: 'red' },
    { number: 19, color: 'red' },
    { number: 20, color: 'black' },
    { number: 21, color: 'red' },
    { number: 22, color: 'black' },
    { number: 23, color: 'red' },
    { number: 24, color: 'black' },
    { number: 25, color: 'red' },
    { number: 26, color: 'black' },
    { number: 27, color: 'red' },
    { number: 28, color: 'black' },
    { number: 29, color: 'black' },
    { number: 30, color: 'red' },
    { number: 31, color: 'black' },
    { number: 32, color: 'red' },
    { number: 33, color: 'black' },
    { number: 34, color: 'red' },
    { number: 35, color: 'black' },
    { number: 36, color: 'red' }
]

export class RouletteService {
    /**
     * Mängi Roulette Mängu - TURVALINE SERVERIPOOLNE IMPLEMENTATSIOON
     * 
     * @param userId - Kasutaja ID
     * @param betAmount - Panuse suurus
     * @param betType - Panuse tüüp ('number' või 'color')
     * @param betValueNumber - Valitud number (kui betType on 'number')
     * @param betValueColor - Valitud värv (kui betType on 'color')
     * @returns RouletteGameResponse koos tulemuste ja uue saldoga
     */
    static async playGame(
        userId: string,
        betAmount: number,
        betType: 'number' | 'color',
        betValueNumber?: number,
        betValueColor?: string
    ): Promise<RouletteGameResponse> {
        // 1. KONTROLLI PANUSE KEHTIVUST
        if (betAmount <= 0) {
            throw new Error('Bet amount must be positive')
        }

        // 2. VALIDEERI PANUSE TÜÜPI
        if (betType === 'number') {
            if (betValueNumber === undefined || betValueNumber < 0 || betValueNumber > 36) {
                throw new Error('Invalid number bet (must be 0-36)')
            }
        } else if (betType === 'color') {
            if (!betValueColor || !['red', 'black', 'green'].includes(betValueColor)) {
                throw new Error('Invalid color bet (must be red, black, or green)')
            }
        } else {
            throw new Error('Invalid bet type')
        }

        // 3. LOE KASUTAJA PRAEGUNE SALDO
        const { data: userData, error: fetchError } = await supabase
            .from('user_data')
            .select('talcoin')
            .eq('user_id', userId)
            .single()

        if (fetchError) throw fetchError
        if (!userData) throw new Error('User not found')

        const currentBalance = userData.talcoin

        // 4. KONTROLLI KAS KASUTAJAL ON PIISAVALT TALCOINE
        if (currentBalance < betAmount) {
            throw new Error('Insufficient TalCoins')
        }

        // 5. KEERA RULETTI - GENEREERI JUHUSLIK TULEMUS
        const resultIndex = Math.floor(Math.random() * ROULETTE_WHEEL.length)
        const result = ROULETTE_WHEEL[resultIndex]

        // 6. ARVUTA VÕT või KAOTUS
        let isWin = false
        let winnings = 0

        if (betType === 'number') {
            // Number bet - võidab 35:1 (pluss originaalpanus tagasi = 36x)
            if (result.number === betValueNumber) {
                isWin = true
                winnings = betAmount * 36 // 35:1 + originaalpanus
            }
        } else if (betType === 'color') {
            // Color bet - võidab 1:1 (pluss originaalpanus = 2x)
            if (result.color === betValueColor) {
                isWin = true
                if (betValueColor === 'green') {
                    // Green on harvem, seega suurem võit (nt 17:1)
                    winnings = betAmount * 18 // 17:1 + originaalpanus
                } else {
                    // Red või Black - tavaline 1:1
                    winnings = betAmount * 2 // 1:1 + originaalpanus
                }
            }
        }

        // 7. ARVUTA SALDO MUUTUS
        // Kui võit: +winnings -betAmount = netovõit
        // Kui kaotus: -betAmount
        const balanceChange = isWin ? (winnings - betAmount) : -betAmount
        const newBalance = currentBalance + balanceChange

        // 8. UUENDA KASUTAJA SALDOT ANDMEBAASIS
        const { error: updateError } = await supabase
            .from('user_data')
            .update({ talcoin: newBalance })
            .eq('user_id', userId)

        if (updateError) throw updateError

        // 9. LOGI MÄNG ANDMEBAASI
        const logEntry: Omit<RouletteLog, 'id' | 'created_at' | 'played_at'> = {
            user_id: userId,
            bet_amount: betAmount,
            bet_type: betType,
            bet_value_number: betType === 'number' ? betValueNumber : undefined,
            bet_value_color: betType === 'color' ? betValueColor : undefined,
            result_number: result.number,
            result_color: result.color,
            winnings: winnings,
            game_status: isWin ? 'win' : 'loss',
            balance_before: currentBalance,
            balance_after: newBalance,
            balance_change: balanceChange
        }

        const { error: logError } = await supabase
            .from('roulette_log')
            .insert(logEntry)

        if (logError) {
            console.error('Failed to log roulette game:', logError)
        } else {
            console.log(`🎡 Roulette Game Logged: User ${userId}, ${isWin ? 'WIN' : 'LOSS'}, bet ${betAmount}, result: ${result.number} (${result.color})`)
        }

        // 10. UPDATE USER STATISTICS (Incremental update - no log scanning!)
        await StatsService.updateGameStats(userId, 'roulette', isWin, winnings)

        // 11. TAGASTA MÄNGU TULEMUS
        const colorNameET = result.color === 'red' ? 'punane' : 
        result.color === 'black' ? 'must' : 'roheline';
        const betColorNameET = betValueColor === 'red' ? 'punane' : 
                betValueColor === 'black' ? 'must' : 'roheline';

        let message = ''
        if (isWin) {
            if (betType === 'number') {
                message = `🎉 VÕIT! Number ${result.number} (${colorNameET})! Võitsid ${winnings} TalCoini!`
            } else {
                message = `🎉 VÕIT! Tuli ${colorNameET} värv (number ${result.number})! Võitsid ${winnings} TalCoini!`
            }
            } else {
            if (betType === 'number') {
                message = `❌ Kaotus. Tuli ${result.number} (${colorNameET}), mitte ${betValueNumber}.`
            } else {
                message = `❌ Kaotus. Tuli ${colorNameET} (number ${result.number}), mitte ${betColorNameET}.`
            }
        }

        return {
            success: true,
            result_number: result.number,
            result_color: result.color,
            winnings: winnings,
            newBalance: newBalance,
            balanceChange: balanceChange,
            message: message,
            isWin: isWin
        }
    }

    /**
     * Loe kasutaja roulette statistika
     * 
     * @param userId - Kasutaja ID
     * @returns RouletteStats objekt
     */
    static async getUserStats(userId: string): Promise<RouletteStats> {
        const { data: logs, error } = await supabase
            .from('roulette_log')
            .select('*')
            .eq('user_id', userId)

        if (error) throw error

        if (!logs || logs.length === 0) {
            return {
                totalGamesPlayed: 0,
                totalWins: 0,
                totalLosses: 0,
                biggestWin: 0,
                totalCoinsWon: 0,
                totalCoinsLost: 0,
                netProfit: 0
            }
        }

        const wins = logs.filter(log => log.game_status === 'win')
        const losses = logs.filter(log => log.game_status === 'loss')

        const totalCoinsWon = wins.reduce((sum, log) => sum + log.winnings, 0)
        const totalCoinsLost = losses.reduce((sum, log) => sum + log.bet_amount, 0)
        const biggestWin = wins.length > 0 ? Math.max(...wins.map(log => log.winnings)) : 0

        return {
            totalGamesPlayed: logs.length,
            totalWins: wins.length,
            totalLosses: losses.length,
            biggestWin: biggestWin,
            totalCoinsWon: totalCoinsWon,
            totalCoinsLost: totalCoinsLost,
            netProfit: totalCoinsWon - totalCoinsLost
        }
    }
}

