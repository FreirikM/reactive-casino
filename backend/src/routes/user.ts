import express from 'express'
import { supabase } from '../lib/supabase.js'
import { authenticateUser } from '../middleware/auth.js'
import { UserService } from '../services/user.service.js'

const router = express.Router()

/**
 * GET /api/user/profile-full
 * UNIFIED ENDPOINT - Tagastab KÕIK kasutaja andmed ühes päringus!
 */
router.get('/profile-full', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id
        const userData = await UserService.getFullUserData(userId)

        res.status(200).json({
            success: true,
            data: userData
        })
    } catch (error: any) {
        console.error('Get full profile error:', error)
        res.status(500).json({
            error: 'Failed to get full profile',
            message: error.message
        })
    }
})

// Get current user profile (protected route) - LEGACY, kasuta profile-full'i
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

// Change user password (protected route)
router.put('/change-password', authenticateUser, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body

        // Validate required fields
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                error: 'Palun täida kõik väljad'
            })
        }

        // Validate new password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                error: 'Uus parool peab olema vähemalt 8 tähemärki pikk'
            })
        }

        // Get user email from database
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('email')
            .eq('id', req.user!.id)
            .single()

        if (userError || !userData) {
            return res.status(404).json({
                error: 'Kasutajat ei leitud'
            })
        }

        // Verify current password by attempting to sign in
        // Since persistSession is false, this won't contaminate our service_role client
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: userData.email,
            password: currentPassword
        })

        if (signInError) {
            return res.status(401).json({
                error: 'Praegune parool on vale'
            })
        }

        // No need to sign out - persistSession: false means no session is stored

        // Update password in Supabase Auth
        const { error: updateError } = await supabase.auth.admin.updateUserById(
            req.user!.id,
            { password: newPassword }
        )

        if (updateError) {
            throw updateError
        }

        res.status(200).json({
            message: 'Parool edukalt muudetud'
        })

    } catch (error: any) {
        console.error('Change password error:', error)
        res.status(500).json({
            error: 'Parooli muutmine ebaõnnestus',
            message: error.message
        })
    }
})

// Delete user account (protected route)
router.delete('/delete', authenticateUser, async (req, res) => {
    try {
        const { username, password } = req.body

        // Validate required fields
        if (!username || !password) {
            return res.status(400).json({
                error: 'Kasutajanimi ja parool on kohustuslikud'
            })
        }

        // Get user data
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('username, email')
            .eq('id', req.user!.id)
            .single()

        if (userError || !userData) {
            return res.status(404).json({
                error: 'Kasutajat ei leitud'
            })
        }

        // Verify username matches
        if (userData.username !== username) {
            return res.status(400).json({
                error: 'Kasutajanimi ei kattu'
            })
        }

        // Verify password by attempting to sign in
        // Since persistSession is false, this won't contaminate our service_role client
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: userData.email,
            password: password
        })

        if (signInError) {
            return res.status(401).json({
                error: 'Vale parool'
            })
        }

        // No need to sign out - persistSession: false means no session is stored

        // Delete user data from related tables
        // 1. Delete from talcoin table
        const { error: talcoinError } = await supabase
            .from('talcoin')
            .delete()
            .eq('user_id', req.user!.id)

        if (talcoinError) {
            console.error('Error deleting talcoin data:', talcoinError)
        }

        // 2. Delete from upgrades_owned table (if exists)
        const { error: upgradesError } = await supabase
            .from('upgrades_owned')
            .delete()
            .eq('user_id', req.user!.id)

        if (upgradesError) {
            console.error('Error deleting upgrades data:', upgradesError)
        }

        // 3. Delete from users table
        const { error: deleteUserError } = await supabase
            .from('users')
            .delete()
            .eq('id', req.user!.id)

        if (deleteUserError) {
            throw deleteUserError
        }

        // 4. Delete from Supabase Auth
        const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(
            req.user!.id
        )

        if (deleteAuthError) {
            console.error('Error deleting auth user:', deleteAuthError)
            // Continue anyway since main data is deleted
        }

        res.status(200).json({
            message: 'Konto edukalt kustutatud'
        })

    } catch (error: any) {
        console.error('Delete account error:', error)
        res.status(500).json({
            error: 'Konto kustutamine ebaõnnestus',
            message: error.message
        })
    }
})

export default router