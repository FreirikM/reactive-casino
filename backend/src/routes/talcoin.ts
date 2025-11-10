/**
 * TalCoin Routes
 *
 * Haldab TalCoin süsteemi HTTP endpointid
 */

import express from 'express'
import { authenticateUser } from '../middleware/auth.js'
import { TalcoinService } from '../services/talcoin.service.js'

const router = express.Router()

/**
 * POST /api/talcoin/initialize
 * Initsialiseerib kasutaja TalCoin andmed
 * OPTIMEERITUD: Tagastab ka statistika, vältimaks eraldi getStats päringut
 */
router.post('/initialize', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const result = await TalcoinService.initializeUserData(userId)

        res.status(200).json({
            message: 'TalCoin data initialized successfully',
            initialized: result.initialized,
            stats: result.stats  // OPTIMEERITUD: Lisa stats vastusesse
        })
    } catch (error: any) {
        console.error('TalCoin initialization error:', error)
        res.status(500).json({
            error: 'Failed to initialize TalCoin data',
            message: error.message
        })
    }
})

/**
 * GET /api/talcoin/stats
 * Tagastab kasutaja TalCoin statistika
 */
router.get('/stats', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const stats = await TalcoinService.getUserStats(userId)

        res.status(200).json(stats)
    } catch (error: any) {
        console.error('Get TalCoin stats error:', error)
        res.status(500).json({
            error: 'Failed to get TalCoin stats',
            message: error.message
        })
    }
})

/**
 * POST /api/talcoin/click
 * Käsitleb kasutaja klikki
 */
router.post('/click', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const result = await TalcoinService.processClick(userId)

        res.status(200).json(result)
    } catch (error: any) {
        console.error('TalCoin click error:', error)
        res.status(500).json({
            error: 'Failed to process click',
            message: error.message
        })
    }
})

export default router