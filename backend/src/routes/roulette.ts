/**
 * Roulette Mängu Teed (Routes)
 *
 * Haldab Roulette mängu HTTP API endpointid.
 * Kasutab Express.js routereid ja autentimise middleware'i.
 */

import express from 'express'
import { authenticateUser } from '../middleware/auth.js'
import { RouletteService } from '../services/roulette.service.js'

const router = express.Router()

/**
 * GET /api/roulette/stats
 * 
 * Tagastab kasutaja roulette mängu statistika.
 * 
 * Vastuse näide:
 * {
 *   totalGamesPlayed: 250,
 *   totalWins: 95,
 *   totalLosses: 155,
 *   biggestWin: 3600,
 *   totalCoinsWon: 15000,
 *   totalCoinsLost: 12000,
 *   netProfit: 3000
 * }
 */
router.get('/stats', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const stats = await RouletteService.getUserStats(userId)
        res.status(200).json(stats)
    } catch (error: any) {
        console.error('Failed to fetch roulette stats:', error)
        res.status(500).json({
            error: 'Failed to fetch statistics',
            message: error.message
        })
    }
})

/**
 * POST /api/roulette/play
 * 
 * Mängib roulette mängu turvaliselt serveripoolse valideerimisega.
 * 
 * Päringu keha (Request body): 
 * {
 *   betAmount: number,
 *   betType: 'number' | 'color',
 *   betValueNumber?: number (0-36, required if betType is 'number'),
 *   betValueColor?: string ('red'|'black'|'green', required if betType is 'color')
 * }
 * 
 * Turvafunktsioonid:
 * - Valideerib kasutaja autentimist (authenticateUser middleware)
 * - Valideerib et panus on positiivne number
 * - Valideerib panuse tüüpi ja väärtust
 * - Kontrollib et kasutajal on piisav saldo
 * - Kogu mängu loogika ja RNG (Random Number Generation) serveris
 * - Atomaarsed saldo uuendused
 * 
 * Vastuse näide (võit):
 * {
 *   success: true,
 *   result_number: 7,
 *   result_color: "red",
 *   winnings: 200,
 *   newBalance: 1200,
 *   balanceChange: 100,
 *   message: "🎉 VÕIT! Number 7 (red)! Võitsid 200 TalCoini!",
 *   isWin: true
 * }
 * 
 * Vastuse näide (kaotus):
 * {
 *   success: true,
 *   result_number: 13,
 *   result_color: "black",
 *   winnings: 0,
 *   newBalance: 900,
 *   balanceChange: -100,
 *   message: "❌ Kaotus. Tuli black (number 13), mitte red.",
 *   isWin: false
 * }
 */
router.post('/play', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const { betAmount, betType, betValueNumber, betValueColor } = req.body

        // 1. VALIDEERI PANUSE SUMMAT
        if (typeof betAmount !== 'number') {
            return res.status(400).json({
                error: 'Invalid bet amount',
                message: 'Bet amount must be a number'
            })
        }

        // 2. VALIDEERI PANUSE TÜÜPI
        if (betType !== 'number' && betType !== 'color') {
            return res.status(400).json({
                error: 'Invalid bet type',
                message: 'Bet type must be "number" or "color"'
            })
        }

        // 3. VALIDEERI PANUSE VÄÄRTUST
        if (betType === 'number') {
            if (typeof betValueNumber !== 'number') {
                return res.status(400).json({
                    error: 'Invalid bet value',
                    message: 'betValueNumber is required for number bets'
                })
            }
        } else if (betType === 'color') {
            if (typeof betValueColor !== 'string') {
                return res.status(400).json({
                    error: 'Invalid bet value',
                    message: 'betValueColor is required for color bets'
                })
            }
        }

        // 4. MÄNGI MÄNGU
        const result = await RouletteService.playGame(
            userId,
            betAmount,
            betType,
            betValueNumber,
            betValueColor
        )

        res.status(200).json(result)
    } catch (error: any) {
        console.error('Roulette play error:', error)
        
        // Spetsiifilised veateated
        if (error.message.includes('Insufficient TalCoins')) {
            return res.status(400).json({
                error: 'Insufficient balance',
                message: 'Sul ei ole piisavalt TalCoine selle panuse jaoks'
            })
        }

        if (error.message.includes('Invalid')) {
            return res.status(400).json({
                error: 'Invalid input',
                message: error.message
            })
        }

        res.status(500).json({
            error: 'Game error',
            message: 'Viga mängu mängimisel. Palun proovi uuesti.'
        })
    }
})

export default router

