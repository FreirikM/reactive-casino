import express from 'express'
import { authenticateUser } from '../middleware/auth.js'
import { StatsService } from '../services/stats.service.js'

const router = express.Router()

/**
 * GET /api/stats/leaderboard
 * Tagastab edetabeli andmed kõigi kasutajate kohta
 */
router.get('/leaderboard', authenticateUser, async (req, res) => {
    try {
        const leaderboardData = await StatsService.getLeaderboardStats()
        
        res.status(200).json({
            success: true,
            data: leaderboardData
        })
    } catch (error: any) {
        console.error('Get leaderboard error:', error)
        res.status(500).json({
            error: 'Failed to fetch leaderboard data',
            message: error.message
        })
    }
})

export default router
