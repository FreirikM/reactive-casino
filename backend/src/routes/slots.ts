/**
 * Slots Mängu Teed (Routes)
 *
 * Haldab Slots mängu HTTP API endpointid.
 * Kasutab Express.js routereid ja autentimise middleware'i.
 */

import express from 'express'
import { authenticateUser } from '../middleware/auth.js'
import { SlotsService } from '../services/slots.service.js'

const router = express.Router()

/**
 * GET /api/slots/stats
 * 
 * Tagastab kasutaja slots mängu statistika.
 * 
 * Vastuse näide:
 * {
 *   totalGamesPlayed: 150,
 *   totalWins: 65,
 *   biggestWin: 5000,
 *   totalCoinsWon: 12500
 * }
 */
router.get('/stats', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const stats = await SlotsService.getUserStats(userId)
        res.status(200).json(stats)
    } catch (error: any) {
        console.error('Failed to fetch slots stats:', error)
        res.status(500).json({
            error: 'Failed to fetch statistics',
            message: error.message
        })
    }
})

/**
 * POST /api/slots/play
 * 
 * Mängib slots mängu turvaliselt serveripoolse valideerimisega.
 * 
 * Päringu keha (Request body): { betAmount: number }
 * 
 * Turvafunktsioonid:
 * - Valideerib kasutaja autentimist (authenticateUser middleware)
 * - Valideerib et panus on positiivne number
 * - Kontrollib et kasutajal on piisav saldo
 * - Kogu mängu loogika ja RNG (Random Number Generation) serveris
 * - Atomaarsed saldo uuendused
 * 
 * Vastuse näide:
 * {
 *   success: true,
 *   reels: ["🍒", "🍒", "🍉", "⭐", "💎"],
 *   winnings: 150,
 *   newBalance: 950,
 *   message: "Võit 1.5x! Sa võitsid 150 TalCoini!"
 * }
 */
router.post('/play', authenticateUser, async (req, res) => {
    try {
        // Loe kasutaja ID autentimise middleware'ist
        const userId = req.user!.id
        
        // Loe panuse summa päringu kehast
        const { betAmount } = req.body

        // 1. VALIDEERI PANUSE SUMMAT
        // Kontrolli kas betAmount on number (mitte string ega undefined)
        if (typeof betAmount !== 'number') {
            return res.status(400).json({
                error: 'Invalid bet amount',
                message: 'Bet amount must be a number'
            })
        }

        // 2. MÄNGI MÄNGU
        // Kõik valideerimised ja loogika on SlotsService'is
        const result = await SlotsService.playGame(userId, betAmount)

        // 3. TAGASTA TULEMUS
        // Status 200 = edukas päring
        res.status(200).json(result)
    } catch (error: any) {
        console.error('Slots game error:', error)
        
        // 4. KÄSITLE VIGU
        // Kui kasutajal pole piisavalt raha
        if (error.message === 'Insufficient TalCoins for this bet') {
            return res.status(400).json({ // Status 400 = vigane päring
                error: 'Insufficient balance',
                message: error.message
            })
        }

        // Muud vead (nt. andmebaasi viga)
        res.status(500).json({ // Status 500 = serveri viga
            error: 'Failed to play slots game',
            message: error.message
        })
    }
})

export default router

