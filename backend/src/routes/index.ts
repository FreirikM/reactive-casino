import express from 'express'
import databaseRoutes from './database.js'
import authRoutes from './auth.js'
import userRoutes from './user.js'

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

// Authentication routes
router.use('/auth', authRoutes)

// User routes
router.use('/user', userRoutes)

export default router