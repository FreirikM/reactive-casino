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
import statsRoutes from './stats.js'

const router = express.Router()

// Tervise kontroll
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString()
    })
})

// Andmebaasi marsruudid
router.use('/database', databaseRoutes)

// Konfiguratsioon (staatilised andmed)
router.use('/config', configRoutes)

// Autentimise marsruudid
router.use('/auth', authRoutes)

// Kasutaja marsruudid
router.use('/user', userRoutes)

// TalCoin marsruudid
router.use('/talcoin', talcoinRoutes)

// Täienduste marsruudid (talcoin all)
router.use('/talcoin/upgrades', upgradesRoutes)

// Slots mängu marsruudid
router.use('/slots', slotsRoutes)

// Blackjack mängu marsruudid
router.use('/blackjack', BlackjackRoutes)

// Rulett mängu marsruudid
router.use('/roulette', rouletteRoutes)

// Statistika marsruudid
router.use('/stats', statsRoutes)

export default router
