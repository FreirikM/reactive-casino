import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

// Admin database connection
router.get('/test', async (req, res) => {
    try {
        // Try to query auth.users table (always exists in Supabase)
        const { error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 })

        if (error) {
            throw error
        }

        res.json({
            status: 'connected',
            message: 'Database connection successful',
            timestamp: new Date().toISOString()
        })
    } catch (error: any) {
        console.error('Database connection error:', error)
        res.status(500).json({
            status: 'error',
            message: error.message || 'Database connection failed'
        })
    }
})

export default router