/**
 * Supabase Client Configuration for Backend
 *
 * This file creates and exports a Supabase client that the backend uses
 * to interact with the database and authentication system.
 */

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

/**
 * Load Environment Variables
 *
 * Reads the .env file to access Supabase credentials.
 * These credentials should NEVER be committed to version control.
 */
dotenv.config()

/**
 * Get Supabase Configuration from Environment Variables
 *
 * SUPABASE_URL: The unique URL for your Supabase project
 * Example: https://abcdefghijklmnop.supabase.co
 *
 * SUPABASE_SERVICE_ROLE_KEY: A secret key with admin privileges
 * This key bypasses Row Level Security (RLS) and should only be used on the backend.
 * NEVER use this key in frontend code - it would expose full database access!
 */
const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

/**
 * Validate Required Environment Variables
 *
 * If either variable is missing, throw an error immediately.
 * This prevents the server from starting with invalid configuration,
 * making it easier to catch setup mistakes early.
 */
if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables in backend')
}

/**
 * Create Supabase Client for Backend Use
 *
 * This client is configured specifically for backend/server-side usage:
 *
 * 1. Uses SERVICE ROLE KEY (not anon key):
 *    - Has full admin privileges
 *    - Bypasses Row Level Security (RLS)
 *    - Can create/delete users, access all data
 *    - Should ONLY be used on the backend server
 *
 * 2. Auth Configuration:
 *    - autoRefreshToken: false
 *      We don't need automatic token refresh on the backend because
 *      we're not maintaining long-lived user sessions here.
 *
 *    - persistSession: false
 *      We don't store sessions on the backend. Each request is authenticated
 *      independently using the JWT token sent from the frontend.
 *
 * Why these settings?
 * - The backend is stateless (doesn't remember previous requests)
 * - Each API request includes its own authentication token
 * - This makes the backend more scalable and easier to deploy
 */
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

/**
 * SECURITY NOTE:
 *
 * Frontend vs Backend Supabase Clients:
 *
 * Backend (this file):
 * - Uses SERVICE_ROLE_KEY
 * - Has full database access
 * - Bypasses security rules
 * - Used for admin operations
 *
 * Frontend (if you create one):
 * - Uses ANON_KEY (public key)
 * - Respects Row Level Security
 * - Limited access based on user permissions
 * - Safe to expose in browser
 *
 * NEVER use the service role key in frontend code!
 */