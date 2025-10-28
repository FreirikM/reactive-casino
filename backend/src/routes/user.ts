import express from 'express'
import { supabase } from '../lib/supabase.js'
import { authenticateUser } from '../middleware/auth.js'

const router = express.Router()

// Get current user profile (protected route)
router.get('/me', authenticateUser, async (req, res) => {
    try {
        const { data: userData, error } = await supabase
            .from('users')
            .select('id, username, first_name, last_name, email, phone_number, created_at, last_login')
            .eq('id', req.user!.id)
            .single()

        if (error) {
            throw error
        }

        res.status(200).json({
            user: userData
        })
    } catch (error: any) {
        console.error('Get profile error:', error)
        res.status(500).json({
            error: 'Failed to get profile',
            message: error.message
        })
    }
})

// Update user profile (protected route)
router.put('/me', authenticateUser, async (req, res) => {
    try {
        const { firstName, lastName, phoneNumber } = req.body

        const updateData: any = {}
        if (firstName) updateData.first_name = firstName
        if (lastName) updateData.last_name = lastName
        if (phoneNumber !== undefined) updateData.phone_number = phoneNumber

        const { data: userData, error } = await supabase
            .from('users')
            .update(updateData)
            .eq('id', req.user!.id)
            .select()
            .single()

        if (error) {
            throw error
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: userData
        })
    } catch (error: any) {
        console.error('Update profile error:', error)
        res.status(500).json({
            error: 'Failed to update profile',
            message: error.message
        })
    }
})

// Logout user (protected route)
router.post('/logout', authenticateUser, async (req, res) => {
    try {
        // Get token from Authorization header
        const token = req.headers.authorization?.split(' ')[1]

        if (token) {
            // Sign out the user session
            await supabase.auth.admin.signOut(token)
        }

        res.status(200).json({
            message: 'Logout successful'
        })
    } catch (error: any) {
        console.error('Logout error:', error)
        res.status(500).json({
            error: 'Logout failed',
            message: error.message
        })
    }
})

// Update user data including username and email (protected route)
router.put('/update', authenticateUser, async (req, res) => {
    try {
        const { username, firstName, lastName, email, phoneNumber } = req.body

        // Prepare update data for users table
        const updateData: any = {}
        if (username) updateData.username = username
        if (firstName) updateData.first_name = firstName
        if (lastName) updateData.last_name = lastName
        if (email) updateData.email = email
        if (phoneNumber !== undefined) updateData.phone_number = phoneNumber

        // Check if username already exists (if username is being changed)
        if (username) {
            const { data: existingUser } = await supabase
                .from('users')
                .select('id')
                .eq('username', username)
                .neq('id', req.user!.id)
                .single()

            if (existingUser) {
                return res.status(400).json({
                    error: 'Kasutajanimi on juba kasutusel'
                })
            }
        }

        // Check if email already exists (if email is being changed)
        if (email) {
            const { data: existingEmail } = await supabase
                .from('users')
                .select('id')
                .eq('email', email)
                .neq('id', req.user!.id)
                .single()

            if (existingEmail) {
                return res.status(400).json({
                    error: 'E-mail on juba kasutusel'
                })
            }

            // Update email in Supabase Auth as well
            const { error: authError } = await supabase.auth.admin.updateUserById(
                req.user!.id,
                { email: email }
            )

            if (authError) {
                throw authError
            }
        }

        // Update user data in users table
        const { data: userData, error } = await supabase
            .from('users')
            .update(updateData)
            .eq('id', req.user!.id)
            .select()
            .single()

        if (error) {
            throw error
        }

        res.status(200).json({
            message: 'Andmed edukalt uuendatud',
            user: userData
        })
    } catch (error: any) {
        console.error('Update user data error:', error)
        res.status(500).json({
            error: 'Andmete uuendamine ebaõnnestus',
            message: error.message
        })
    }
})

export default router