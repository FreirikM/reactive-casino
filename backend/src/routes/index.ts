import express from 'express'
import databaseRoutes from './database.js'
import authRoutes from './auth.js'
import userRoutes from './user.js'
import talcoinRoutes from './talcoin.js'
import upgradesRoutes from './upgrades.js'
import slotsRoutes from './slots.js'
import BlackjackRoutes from './blackjack.js'
import rouletteRoutes from './roulette.js'
import configRoutes from './config.js'

const router = express.Router()

// Health check
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString()
    })
})

// Database routes
router.use('/database', databaseRoutes)

// Config routes (STATIC DATA)
router.use('/config', configRoutes)

// Authentication routes
router.use('/auth', authRoutes)

// User routes
router.use('/user', userRoutes)

// TalCoin routes
router.use('/talcoin', talcoinRoutes)

// Upgrades routes (nested under talcoin)
router.use('/talcoin/upgrades', upgradesRoutes)

// Slots game routes
router.use('/slots', slotsRoutes)

// Blackjack game routes
router.use('/blackjack', BlackjackRoutes)

// Roulette game routes
router.use('/roulette', rouletteRoutes)

export default router