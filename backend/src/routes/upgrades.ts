/**
 * TalCoin Upgrades Routes
 */

import express from 'express'
import { authenticateUser } from '../middleware/auth.js'
import { UpgradeService } from '../services/upgrade.service.js'
import { TalcoinService } from '../services/talcoin.service.js'

const router = express.Router()

/**
 * GET /api/talcoin/upgrades
 * Get all available upgrades with user's current levels
 */
router.get('/', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id

        // Get user's level
        const stats = await TalcoinService.getUserStats(userId)
        
        // Get upgrades with user data
        const upgrades = await UpgradeService.getAvailableUpgrades(userId, stats.coinLevel)

        res.status(200).json({
            upgrades,
            user_level: stats.coinLevel,
            user_talcoin: stats.talCoinAmount
        })
    } catch (error: any) {
        console.error('Get upgrades error:', error)
        res.status(500).json({
            error: 'Failed to get upgrades',
            message: error.message
        })
    }
})

/**
 * GET /api/talcoin/upgrades/purchased
 * Get user's purchased upgrades
 */
router.get('/purchased', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const upgrades = await UpgradeService.getUserUpgrades(userId)

        res.status(200).json({ upgrades })
    } catch (error: any) {
        console.error('Get purchased upgrades error:', error)
        res.status(500).json({
            error: 'Failed to get purchased upgrades',
            message: error.message
        })
    }
})

/**
 * GET /api/talcoin/upgrades/stats
 * Get user's combined upgrade stats
 */
router.get('/stats', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const stats = await UpgradeService.getUserUpgradeStats(userId)

        res.status(200).json(stats)
    } catch (error: any) {
        console.error('Get upgrade stats error:', error)
        res.status(500).json({
            error: 'Failed to get upgrade stats',
            message: error.message
        })
    }
})

/**
 * POST /api/talcoin/upgrades/purchase
 * Purchase an upgrade
 */
router.post('/purchase', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const { upgrade_id } = req.body

        if (!upgrade_id) {
            return res.status(400).json({
                error: 'Missing required field',
                message: 'upgrade_id is required'
            })
        }

        const result = await UpgradeService.purchaseUpgrade(userId, upgrade_id)

        res.status(200).json(result)
    } catch (error: any) {
        console.error('Purchase upgrade error:', error)
        res.status(400).json({
            error: 'Failed to purchase upgrade',
            message: error.message
        })
    }
})

export default router

