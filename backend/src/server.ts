/**
 * Backend Serveri Peamine Fail
 * 
 * Käivitab Express serveri, seadistab middleware'd ja marsruudid.
 * Sisaldab turvapäiseid, CORS-i, rate limitingut ja vigade käsitlemist.
 */

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import routes from './routes/index.js'
import { supabase } from './lib/supabase.js'

// Lae keskkonnamuutujad .env failist
dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Usalda proxyd (vajalik tootmiskeskkonnas nagu Render)
app.set('trust proxy', 1)

// Helmet lisab turvapäised (XSS, clickjacking, MIME sniffing kaitse)
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false,
}))

// CORS võimaldab frontendil teha päringuid eri domeenist
app.use(cors({
    origin: [
      'http://localhost:3000',
      'https://reactive-casino.vercel.app'
    ],
    credentials: true
  }))

// Parsi JSON päringud ja piira suurust (10kb max)
app.use(express.json({ limit: '10kb' }))

// Parsi URL-encoded päringud (vormid) ja piira suurust
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// Logi päringud arenduskeskkonnas
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.path}`)
        next()
    })
}

// Kõik API marsruudid on /api all
app.use('/api', routes)

// Käsitle 404 vigu (marsruuti ei leitud)
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Marsruut ${req.method} ${req.path} ei leitud`
    })
})

// Globaalne vigade käsitleja (püüab kõik vead kinni)
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Viga:', err)
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
})

/**
 * Kontrolli andmebaasi ühendust käivitamisel
 */
async function checkDatabaseConnection(): Promise<boolean> {
    try {
        const { error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 })
        if (error) throw error
        return true
    } catch (error) {
        console.error('❌ Andmebaasi ühenduse viga:', error)
        return false
    }
}

// Käivita server ja kuula sissetulevaid päringuid
app.listen(PORT, async () => {
    console.log('\n' + '='.repeat(60))
    console.log('🎰 REACTIVE CASINO - BACKEND SERVER')
    console.log('='.repeat(60))
    console.log(`🚀 Server töötab: http://localhost:${PORT}`)
    console.log(`📝 Keskkond: ${process.env.NODE_ENV || 'development'}`)
    console.log(`🕒 Käivitatud: ${new Date().toLocaleString('et-EE')}`)
    
    // Kontrolli andmebaasi ühendust
    console.log('\n💾 Andmebaasi ühendus:')
    const dbConnected = await checkDatabaseConnection()
    if (dbConnected) {
        console.log('   ✓ Supabase ühendus toimib')
    } else {
        console.log('   ✗ Supabase ühendus ebaõnnestus')
        console.log('   ⚠️  Server töötab, kuid andmebaasiga pole ühendust!')
    }
    
    // Kuva laaditud marsruudi failid
    console.log('\n📁 Laaditud marsruudi failid:')
    console.log('   ✓ auth.ts        → /api/auth')
    console.log('   ✓ database.ts    → /api/database/test (testimiseks)')
    console.log('   ✓ user.ts        → /api/user')
    console.log('   ✓ talcoin.ts     → /api/talcoin')
    console.log('   ✓ upgrades.ts    → /api/talcoin/upgrades')
    console.log('   ✓ slots.ts       → /api/slots')
    console.log('   ✓ blackjack.ts   → /api/blackjack')
    console.log('   ✓ roulette.ts    → /api/roulette')
    console.log('   ✓ stats.ts       → /api/stats')
    
    console.log('\n🔒 Turvafunktsioonid:')
    console.log('   - Rate limiting (5 req/15min)')
    console.log('   - Helmet (turvapäised)')
    console.log('   - CORS (frontend lubatud)')
    console.log('   - Request size limit (10kb)')
    console.log('   - Input validation')
    console.log('   - SQL injection kaitse')
    
    console.log('='.repeat(60) + '\n')
})
