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

export default router