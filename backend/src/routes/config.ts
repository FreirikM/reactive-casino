/**
 * Config Routes
 * 
 * Serves static game configuration data.
 * Public endpoint - no auth required to see game rules.
 */

import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

/**
 * GET /api/config/static
 * Returns all static game data (upgrades, levels)
 */
router.get('/static', async (req, res) => {
    try {
        // Fetch upgrades definition
        const { data: upgrades, error: upgradesError } = await supabase
            .from('talcoin_upgrades')
            .select('*')
            .order('sort_order', { ascending: true })

        if (upgradesError) throw upgradesError

        // Fetch levels definition
        const { data: levels, error: levelsError } = await supabase
            .from('talcoin_levels')
            .select('*')
            .order('level', { ascending: true })

        if (levelsError) throw levelsError

        // Cache-Control: Public, cache for 1 hour (3600 seconds)
        // This tells the browser/CDN to cache this response
        res.set('Cache-Control', 'public, max-age=3600')

        res.json({
            upgrades,
            levels
        })

    } catch (error: any) {
        console.error('Get static config error:', error)
        res.status(500).json({
            error: 'Failed to get static config',
            message: error.message
        })
    }
})

export default router

