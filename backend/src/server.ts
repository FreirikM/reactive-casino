/**
 * Reactive Casino Backend Server
 *
 * This is the main entry point for our Express.js backend server.
 * It sets up middleware, routes, and error handling.
 */

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import routes from './routes/index.js'

/**
 * Load Environment Variables
 *
 * dotenv.config() reads the .env file and loads variables into process.env
 * This must be done FIRST before accessing any environment variables
 *
 * Example .env file:
 * PORT=4000
 * SUPABASE_URL=https://xxx.supabase.co
 * FRONTEND_URL=http://localhost:3000
 */
dotenv.config()

// Create Express application instance
const app = express()

// Set port from environment variable, or default to 4000
const PORT = process.env.PORT || 4000

/**
 * MIDDLEWARE CONFIGURATION
 *
 * Middleware functions are executed in order for every request.
 * Think of them as a pipeline that requests pass through.
 */

/**
 * CORS Middleware (Cross-Origin Resource Sharing)
 *
 * Allows our frontend (running on port 3000) to make requests to our backend (port 4000).
 * Without CORS, browsers block requests between different origins for security.
 *
 * - origin: Which domains can access our API
 * - credentials: Allow cookies and authorization headers to be sent
 */
app.use(cors({
    origin: [
      'http://localhost:3000',
      'https://reactive-casino.vercel.app/'
    ],
    credentials: true
  }));

/**
 * JSON Body Parser Middleware
 *
 * Parses incoming requests with JSON payloads and makes the data
 * available in req.body
 *
 * Example: If client sends { "username": "john" }, you can access it as req.body.username
 */
app.use(express.json())

/**
 * Development Request Logger
 *
 * Only runs in development mode to log all incoming requests.
 * Helps with debugging by showing what requests are hitting the server.
 *
 * Example output: "POST /api/auth/login"
 */
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${req.method} ${req.path}`)
        next() // Pass control to the next middleware
    })
}

/**
 * API ROUTES
 *
 * All routes defined in ./routes/index.js are mounted under /api
 *
 * Examples:
 * - /api/health → Health check
 * - /api/auth/register → User registration
 * - /api/auth/login → User login
 * - /api/user/me → Get current user profile
 */
app.use('/api', routes)

/**
 * 404 NOT FOUND HANDLER
 *
 * This catches any requests that don't match our defined routes.
 * Must be placed AFTER all other routes.
 *
 * Example: If user tries to access /api/nonexistent, this will respond with 404
 */
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.path} not found`
    })
})

/**
 * GLOBAL ERROR HANDLER
 *
 * Catches any errors that occur in routes or middleware.
 * Must have 4 parameters (err, req, res, next) to be recognized as error handler.
 *
 * - Logs the error for debugging
 * - Sends generic error message to client
 * - In development, includes actual error message for debugging
 * - In production, hides error details for security
 */
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err)
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    })
})

/**
 * START THE SERVER
 *
 * app.listen() starts the server and makes it listen for incoming requests
 * on the specified port.
 *
 * Once running, the server can be accessed at http://localhost:4000
 */
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`)
})