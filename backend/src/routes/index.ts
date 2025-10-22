import express from 'express'
import databaseRoutes from './database.js'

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

export default router