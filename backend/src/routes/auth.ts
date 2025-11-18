/**
 * Autentimise Marsruudid
 * 
 * Sisaldab kasutajate registreerimise, sisselogimise ja sessiooni haldamise loogikat.
 * Kõik marsruudid on kaitstud rate limiteriga (5 päringut per 15 min per IP).
 */

import express from 'express'
import rateLimit from 'express-rate-limit'
import { supabase } from '../lib/supabase.js'
import {
    validatePassword,
    validateEmail,
    validateUsername,
    validateName,
    validatePhoneNumber,
    normalizeEmail,
    hasSQLInjectionPattern
} from '../utils/validation.js'

const router = express.Router()

// Rate limiter kaitseb jõhkra jõu rünnakute vastu
const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        error: 'Too many attempts',
        message: 'Liiga palju katseid. Palun proovi 15 minuti pärast uuesti.'
    },
    standardHeaders: true,
    legacyHeaders: false,
})

router.use(authRateLimiter)

/**
 * POST /api/auth/register
 * Registreerib uue kasutaja süsteemi
 */
router.post('/register', async (req, res) => {
    try {
        let { username, firstName, lastName, email, phoneNumber, password } = req.body

        // Kontrolli, et kõik kohustuslikud väljad on olemas
        if (!username || !firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'Kõik väljad on nõutud'
            })
        }

        // Valideeri kasutajanimi (3-20 tähemärki, algab tähega)
        const usernameValidation = validateUsername(username)
        if (!usernameValidation.valid) {
            return res.status(400).json({
                error: 'Invalid username',
                message: usernameValidation.message
            })
        }

        // Valideeri eesnimi (2-50 tähemärki)
        const firstNameValidation = validateName(firstName, 'Eesnimi')
        if (!firstNameValidation.valid) {
            return res.status(400).json({
                error: 'Invalid first name',
                message: firstNameValidation.message
            })
        }

        // Valideeri perekonnanimi (2-50 tähemärki)
        const lastNameValidation = validateName(lastName, 'Perekonnanimi')
        if (!lastNameValidation.valid) {
            return res.status(400).json({
                error: 'Invalid last name',
                message: lastNameValidation.message
            })
        }

        // Valideeri e-maili formaat (RFC 5322)
        const emailValidation = validateEmail(email)
        if (!emailValidation.valid) {
            return res.status(400).json({
                error: 'Invalid email',
                message: emailValidation.message
            })
        }

        // Teisenda e-mail väiketähtedeks ja eemalda tühikud
        email = normalizeEmail(email)

        // Valideeri telefoninumber, kui see on antud
        if (phoneNumber) {
            const phoneValidation = validatePhoneNumber(phoneNumber)
            if (!phoneValidation.valid) {
                return res.status(400).json({
                    error: 'Invalid phone number',
                    message: phoneValidation.message
                })
            }
        }

        // Valideeri salasõna tugevus (min 6 tähemärki, täht + number/erimärk)
        const passwordValidation = validatePassword(password)
        if (!passwordValidation.valid) {
            return res.status(400).json({
                error: 'Invalid password',
                message: passwordValidation.message
            })
        }

        // Blokeeri SQL-süsti katsed
        if (hasSQLInjectionPattern(username) || 
            hasSQLInjectionPattern(firstName) || 
            hasSQLInjectionPattern(lastName)) {
            return res.status(400).json({
                error: 'Invalid input',
                message: 'Sisend sisaldab lubamatuid märke'
            })
        }

        // Kontrolli, kas kasutajanimi või e-mail on juba kasutusel
        const { data: existingUsers } = await supabase
            .from('users')
            .select('username, email')
            .or(`username.ilike.${username},email.ilike.${email}`)

        if (existingUsers && existingUsers.length > 0) {
            // Üldine veateade turvalisuse huvides
            return res.status(409).json({
                error: 'User exists',
                message: 'Kasutaja selle kasutajanimega või e-mailiga on juba registreeritud'
            })
        }

        // Loo kasutaja Supabase Auth tabelis
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: email,
            password: password,
            email_confirm: true,
            user_metadata: {
                username: username,
                first_name: firstName,
                last_name: lastName
            }
        })

        if (authError) {
            console.error('Autentimise loomise viga:', authError)
            
            if (authError.message.includes('already registered')) {
                return res.status(409).json({
                    error: 'User exists',
                    message: 'Kasutaja on juba registreeritud'
                })
            }
            
            throw authError
        }

        // Sisesta kasutaja andmed users tabelisse
        const { data: userData, error: userError } = await supabase
            .from('users')
            .insert([
                {
                    id: authData.user.id,
                    username: username,
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    phone_number: phoneNumber || null
                }
            ])
            .select()
            .single()

        if (userError) {
            // Puhasta üles: kustuta auth kasutaja, kui andmebaasi sisestamine ebaõnnestus
            await supabase.auth.admin.deleteUser(authData.user.id)
            console.error('Kasutajatabeli sisestamise viga:', userError)
            throw userError
        }

        // UUENDUS: Initialiseeri TalCoin andmed kohe registreerimisel
        try {
            await supabase.from('user_data').upsert(
                { user_id: userData.id, talcoin: 100 },  // Algus bonus: 100 TalCoini
                { onConflict: 'user_id', ignoreDuplicates: true }
            )
            
            await supabase.from('user_talcoin_data').upsert(
                { user_id: userData.id, talcoin_level: 1, overall_clicks: 0 },
                { onConflict: 'user_id', ignoreDuplicates: true }
            )
        } catch (initError: any) {
            console.error('Viga TalCoin initsialiseerim isel:', initError)
            // Jätka edasi - kasutaja on loodud, TalCoin andmed luuakse hiljem
        }

        // Logi registreerimise sündmus
        console.log(`Uus kasutaja registreeritud: ${userData.username} (${userData.id})`)

        // Tagasta õnnestunud registreerimise vastus
        res.status(201).json({
            message: 'Registreerimine õnnestus',
            user: {
                id: userData.id,
                username: userData.username,
                email: userData.email
            }
        })

    } catch (error: any) {
        console.error('Registreerimise viga:', error)
        
        // Tagasta üldine veateade (ära paljasta sisemisi detaile)
        res.status(500).json({
            error: 'Registration failed',
            message: 'Registreerimine ebaõnnestus. Palun proovi hiljem uuesti.'
        })
    }
})

/**
 * POST /api/auth/login
 * Autendib kasutaja ja tagastab sessiooni tokenid
 */
router.post('/login', async (req, res) => {
    try {
        let { email, password } = req.body

        // Kontrolli, et email ja salasõna on olemas
        if (!email || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'E-mail ja salasõna on nõutud'
            })
        }

        // Valideeri e-maili formaat
        const emailValidation = validateEmail(email)
        if (!emailValidation.valid) {
            // Üldine veateade turvalisuse huvides
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Vale e-mail või salasõna'
            })
        }

        // Normaliseeri e-mail
        email = normalizeEmail(email)

        // Kontrolli salasõna pikkust
        if (!password || password.length < 6 || password.length > 128) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Vale e-mail või salasõna'
            })
        }

        // Blokeeri SQL-süsti katsed
        if (hasSQLInjectionPattern(email)) {
            return res.status(400).json({
                error: 'Invalid input',
                message: 'Sisend sisaldab lubamatuid märke'
            })
        }

        // Autendi kasutaja Supabase'is
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        })

        if (authError) {
            // Logi ebaõnnestunud katse jälgimise jaoks
            console.log(`Ebaõnnestunud sisselogimise katse: ${email}`)
            
            // Üldine veateade turvalisuse huvides
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Vale e-mail või salasõna'
            })
        }

        // Uuenda kasutaja viimast sisselogimise aega
        const { error: updateError } = await supabase
            .from('users')
            .update({ last_login: new Date().toISOString() })
            .eq('id', authData.user.id)

        if (updateError) {
            console.error('Viga last_login uuendamisel:', updateError)
        }

        // Hangi kasutaja andmed andmebaasist
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('id, username, first_name, last_name, email, phone_number, created_at, last_login')
            .eq('id', authData.user.id)
            .single()

        if (userError) {
            console.error('Viga kasutaja andmete hankimisel:', userError)
            throw new Error('Kasutaja andmete hankimine ebaõnnestus')
        }

        // UUENDUS: Veendu, et TalCoin andmed eksisteerivad (vanematele kasutajatele)
        try {
            await supabase.from('user_data').upsert(
                { user_id: userData.id, talcoin: 0 },
                { onConflict: 'user_id', ignoreDuplicates: true }
            )
            
            await supabase.from('user_talcoin_data').upsert(
                { user_id: userData.id, talcoin_level: 1, overall_clicks: 0 },
                { onConflict: 'user_id', ignoreDuplicates: true }
            )
        } catch (initError: any) {
            console.error('Viga TalCoin andmete kontrollimisel:', initError)
            // Jätka edasi - andmed luuakse hiljem
        }

        // Logi õnnestunud sisselogimine
        console.log(`Edukas sisselogimine: ${userData.username} (${userData.id})`)

        // Tagasta kasutaja andmed ja sessiooni tokenid
        res.status(200).json({
            message: 'Sisselogimine õnnestus',
            user: userData,
            session: {
                access_token: authData.session.access_token,
                refresh_token: authData.session.refresh_token,
                expires_at: authData.session.expires_at
            }
        })

    } catch (error: any) {
        console.error('Sisselogimise viga:', error)
        
        // Tagasta üldine veateade (ära paljasta sisemisi detaile)
        res.status(500).json({
            error: 'Login failed',
            message: 'Sisselogimine ebaõnnestus. Palun proovi hiljem uuesti.'
        })
    }
})

/**
 * POST /api/auth/refresh
 * Uuendab aegunud access tokenit kasutades refresh tokenit
 */
router.post('/refresh', async (req, res) => {
    try {
        const { refresh_token } = req.body

        // Kontrolli, et refresh token on olemas
        if (!refresh_token) {
            return res.status(400).json({
                error: 'Missing refresh token',
                message: 'Refresh token on nõutud'
            })
        }

        // Uuenda sessiooni Supabase'is
        const { data, error } = await supabase.auth.refreshSession({
            refresh_token: refresh_token
        })

        if (error) {
            return res.status(401).json({
                error: 'Invalid refresh token',
                message: 'Token on aegunud või vigane'
            })
        }

        // Tagasta uued tokenid
        res.status(200).json({
            message: 'Token uuendatud',
            session: {
                access_token: data.session?.access_token,
                refresh_token: data.session?.refresh_token,
                expires_at: data.session?.expires_at
            }
        })

    } catch (error: any) {
        console.error('Tokeni uuendamise viga:', error)
        res.status(500).json({
            error: 'Refresh failed',
            message: 'Token uuendamine ebaõnnestus'
        })
    }
})

/**
 * POST /api/auth/logout
 * Tühistab kasutaja sessiooni ja invalideerib tokeni
 */
router.post('/logout', async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        
        // Kontrolli, et Authorization päis on õiges formaadis
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Token puudub'
            })
        }

        // Erista token päisest
        const token = authHeader.split(' ')[1]

        // Tühista kasutaja sessioon Supabase'is
        const { error } = await supabase.auth.admin.signOut(token)

        if (error) {
            console.error('Väljalogimise viga:', error)
        }

        // Tagasta õnnestunud väljalogimise vastus
        res.status(200).json({
            message: 'Väljalogimine õnnestus'
        })

    } catch (error: any) {
        console.error('Väljalogimise viga:', error)
        // Tagasta edukas vastus isegi vea korral (klient loeb end väljalogituks)
        res.status(200).json({
            message: 'Väljalogimine õnnestus'
        })
    }
})

export default router
