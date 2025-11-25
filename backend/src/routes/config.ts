/**
 * Konfiguratsiooni Marsruudid
 * 
 * Teenindab staatilisi mängukonfiguratsioonide andmeid
 * Avalik otspunkt - autentimine pole vajalik
 */

import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

/**
 * GET /api/config/static
 * Tagastab kõik staatilised mänguandmed (täiendused, tasemed)
 */
router.get('/static', async (req, res) => {
    try {
        // Hangi täienduste definitsioonid
        const { data: upgrades, error: upgradesError } = await supabase
            .from('talcoin_upgrades')
            .select('*')
            .order('sort_order', { ascending: true })

        if (upgradesError) throw upgradesError

        // Hangi tasemete definitsioonid
        const { data: levels, error: levelsError } = await supabase
            .from('talcoin_levels')
            .select('*')
            .order('level', { ascending: true })

        if (levelsError) throw levelsError

        // Cache-Control: avalik, vahemälus 1 tund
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
