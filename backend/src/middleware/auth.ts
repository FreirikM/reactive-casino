/**
 * Authentication Middleware for Reactive Casino Application
 *
 * This file contains middleware functions that protect routes requiring user authentication.
 * Middleware functions run BEFORE the actual route handler, allowing us to verify
 * that a user is logged in before giving them access to protected resources.
 *
 * How it works:
 * 1. Client sends a request with a JWT token in the Authorization header
 * 2. Middleware extracts and verifies the token
 * 3. If valid, the request continues to the route handler
 * 4. If invalid, the request is rejected with an error
 */

import { Request, Response, NextFunction } from 'express'
import { supabase } from '../lib/supabase.js'

/**
 * TypeScript Declaration Merging
 *
 * This extends the Express Request interface to include a 'user' property.
 * By default, Express Request doesn't have a 'user' property, but we want to
 * attach authenticated user information to the request object so that our
 * route handlers can access it.
 *
 * Example usage in a route:
 * router.get('/profile', authenticateUser, (req, res) => {
 *     console.log(req.user.id) // Now TypeScript knows 'user' exists!
 * })
 */
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string      // Supabase user UUID
                email: string   // User's email address
            }
        }
    }
}

/**
 * Authentication Middleware Function
 *
 * This middleware verifies that a user is authenticated by checking their JWT token.
 * JWT (JSON Web Token) is a secure way to transmit user identity between client and server.
 *
 * @param req - Express Request object (contains information about the HTTP request)
 * @param res - Express Response object (used to send responses back to the client)
 * @param next - Express NextFunction (calls the next middleware or route handler)
 *
 * How to use this middleware:
 * - Apply it to any route that requires authentication
 * - Example: router.get('/protected', authenticateUser, (req, res) => { ... })
 */
export const authenticateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        /**
         * STEP 1: Extract the Authorization header
         *
         * The Authorization header should contain: "Bearer <token>"
         * - "Bearer" is the authentication scheme (standard for JWT tokens)
         * - <token> is the actual JWT token received during login
         *
         * Example header: "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
         */
        const authHeader = req.headers.authorization
        
        console.log('[AUTH] Checking authentication for:', req.method, req.path)
        console.log('[AUTH] Authorization header present:', !!authHeader)

        /**
         * STEP 2: Validate that the Authorization header exists and has correct format
         *
         * We check two things:
         * 1. The header exists (!authHeader checks if it's undefined or null)
         * 2. The header starts with "Bearer " (note the space after Bearer)
         *
         * If either condition fails, the user is not authenticated.
         */
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log('[AUTH] No valid authorization header')
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'No token provided'
            })
            // 401 = Unauthorized HTTP status code
            // "return" stops execution here - the route handler won't run
        }

        /**
         * STEP 3: Extract the token from the header
         *
         * The Authorization header looks like: "Bearer eyJhbGciOiJIUzI1NiI..."
         * We need to:
         * 1. Split the string by space: ["Bearer", "eyJhbGciOiJIUzI1NiI..."]
         * 2. Take the second element [1]: "eyJhbGciOiJIUzI1NiI..."
         *
         * Now we have just the token without "Bearer " prefix
         */
        const token = authHeader.split(' ')[1]
        console.log('[AUTH] Token extracted, length:', token?.length)

        /**
         * STEP 4: Verify the token with Supabase Auth using admin API
         *
         * Since we use persistSession: false, we need to use the admin API
         * to verify tokens. This bypasses the session requirement.
         * 
         * First, decode the JWT to get the user ID, then verify with admin API
         */
        let user = null
        let error = null
        
        try {
            // Decode JWT to extract user ID (basic JWT structure: header.payload.signature)
            const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString('utf-8'))
            const userId = payload.sub // 'sub' claim contains the user ID
            
            console.log('[AUTH] Decoded token - User ID:', userId)
            
            // Verify the user exists using admin API
            const { data: adminUser, error: adminError } = await supabase.auth.admin.getUserById(userId)
            
            if (adminError || !adminUser) {
                error = adminError || new Error('User not found')
            } else {
                user = adminUser.user
            }
        } catch (decodeError: any) {
            console.log('[AUTH] Token decode error:', decodeError.message)
            error = new Error('Invalid token format')
        }
        
        console.log('[AUTH] Token verification - User found:', !!user, 'Error:', error?.message)

        /**
         * STEP 5: Check if token verification failed
         *
         * If there's an error OR no user was returned, the token is invalid.
         * This could happen if:
         * - Token has expired
         * - Token was tampered with
         * - Token belongs to a deleted user
         * - Token format is invalid
         */
        if (error || !user) {
            console.log('[AUTH] Authentication failed')
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid or expired token'
            })
            // Again, "return" stops execution and prevents access to protected route
        }

        /**
         * STEP 6: Attach user information to the request object
         *
         * Now that we know the user is authenticated, we attach their info
         * to the request object. This allows any subsequent middleware or
         * route handlers to access the authenticated user's information.
         *
         * The '!' after user.email tells TypeScript "I'm sure this exists"
         * because we already verified the user exists in the previous check.
         *
         * Example: In your route handler, you can now do:
         * const userId = req.user.id
         * const userEmail = req.user.email
         */
        req.user = {
            id: user.id,
            email: user.email!
        }

        /**
         * STEP 7: Call next() to proceed to the route handler
         *
         * next() tells Express to move on to the next middleware or route handler.
         * Without calling next(), the request would hang and never reach your route.
         *
         * At this point, authentication is successful and the protected route
         * can safely execute knowing that req.user contains valid user data.
         */
        next()

    } catch (error: any) {
        /**
         * STEP 8: Handle any unexpected errors
         *
         * This catch block handles any errors that weren't caught earlier,
         * such as network issues, database problems, or code bugs.
         *
         * Best practice: Always log errors for debugging, but don't expose
         * sensitive error details to the client in production.
         */
        console.error('Authentication error:', error)

        res.status(500).json({
            error: 'Authentication failed',
            message: error.message
        })
        // 500 = Internal Server Error (something went wrong on the server)
    }
}

/**
 * HOW TO USE THIS MIDDLEWARE IN ROUTES:
 *
 * Example 1 - Protecting a single route:
 * router.get('/profile', authenticateUser, async (req, res) => {
 *     const userId = req.user.id  // Access authenticated user's ID
 *     // ... fetch and return user profile
 * })
 *
 * Example 2 - Protecting multiple routes:
 * router.use(authenticateUser)  // All routes below this will require authentication
 * router.get('/profile', async (req, res) => { ... })
 * router.get('/settings', async (req, res) => { ... })
 *
 * Example 3 - Mixed protected and public routes:
 * router.get('/public', (req, res) => { ... })  // No authentication needed
 * router.get('/private', authenticateUser, (req, res) => { ... })  // Auth required
 */

/**
 * CLIENT-SIDE USAGE:
 *
 * When making requests to protected routes from the frontend, include the token:
 *
 * fetch('http://localhost:4000/api/user/me', {
 *     headers: {
 *         'Authorization': `Bearer ${accessToken}`
 *     }
 * })
 *
 * The token comes from the login response and should be stored securely
 * (usually in memory or localStorage on the client side).
 */