import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { username, firstName, lastName, email, phoneNumber, password } = req.body

        // Validate required fields
        if (!username || !firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'Missing required fields',
                message: 'Username, first name, last name, email, and password are required'
            })
        }

        // Validate username length
        if (username.length < 3) {
            return res.status(400).json({
                error: 'Invalid username',
                message: 'Username must be at least 3 characters long'
            })
        }

        // Check if username already exists
        const { data: existingUsername } = await supabase
            .from('users')
            .select('username')
            .eq('username', username)
            .single()

        if (existingUsername) {
            return res.status(409).json({
                error: 'Username taken',
                message: 'This username is already in use'
            })
        }

        // Check if email already exists
        const { data: existingEmail } = await supabase
            .from('users')
            .select('email')
            .eq('email', email)
            .single()

        if (existingEmail) {
            return res.status(409).json({
                error: 'Email taken',
                message: 'This email is already registered'
            })
        }

        // Create auth user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: email,
            password: password,
            email_confirm: true // Auto-confirm email for development
        })

        if (authError) {
            throw authError
        }

        // Insert user data into users table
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
            // If user table insert fails, delete the auth user
            await supabase.auth.admin.deleteUser(authData.user.id)
            throw userError
        }

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: userData.id,
                username: userData.username,
                email: userData.email
            }
        })

    } catch (error: any) {
        console.error('Registration error:', error)
        res.status(500).json({
            error: 'Registration failed',
            message: error.message
        })
    }
})

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'Email and password are required'
            })
        }

        // Sign in with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        })

        if (authError) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            })
        }

        // Update last_login timestamp
        const { error: updateError } = await supabase
            .from('users')
            .update({ last_login: new Date().toISOString() })
            .eq('id', authData.user.id)

        if (updateError) {
            console.error('Error updating last_login:', updateError)
        }

        // Get user data from users table
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('id, username, first_name, last_name, email, phone_number, created_at, last_login')
            .eq('id', authData.user.id)
            .single()

        if (userError) {
            throw userError
        }

        res.status(200).json({
            message: 'Login successful',
            user: userData,
            session: {
                access_token: authData.session.access_token,
                refresh_token: authData.session.refresh_token,
                expires_at: authData.session.expires_at
            }
        })

    } catch (error: any) {
        console.error('Login error:', error)
        res.status(500).json({
            error: 'Login failed',
            message: error.message
        })
    }
})

export default router