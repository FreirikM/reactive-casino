/**
 * LoginModal Component
 *
 * A modal form for user login.
 * Requires email and password.
 */

import {useState} from 'react'
import { TalcoinApiService } from '@/services/talcoin.service'

interface LoginModalProps {
    isOpen: boolean
    onClose: () => void
}

export default function LoginModal({isOpen, onClose}: LoginModalProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            // Call the login API endpoint
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })

            const data = await response.json()

            // Check if login was successful
            if (response.ok) {
                // Success! Store user data and tokens
                localStorage.setItem('user', JSON.stringify(data.user))
                localStorage.setItem('access_token', data.session.access_token)
                localStorage.setItem('refresh_token', data.session.refresh_token)

                // Initialize TalCoin data and load stats immediately
                try {
                    await TalcoinApiService.initialize()
                    await TalcoinApiService.getStats() // This will cache the amount
                } catch (talcoinError) {
                    console.error('TalCoin initialization error:', talcoinError)
                    // Continue anyway - user can still use the app
                }

                // Clear form and close modal
                setEmail('')
                setPassword('')
                onClose()

                // Redirect to dashboard
                window.location.href = '/dashboard'
            } else {
                // Login failed
                setError(data.message || 'Login failed')
            }
        } catch (err: any) {
            setError('Connection error: ' + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] backdrop-blur-sm"
        >
            <div
                className="bg-gradient-to-br from-deep-navy to-royal-blue border-2 border-gold/30 rounded-2xl p-8 w-full max-w-md shadow-2xl"
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gold font-orbitron">Logi sisse</h2>
                    <button
                        className="text-gray-400 hover:text-white text-2xl transition-colors"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email Field */}
                    <div>
                        <label className="block text-s font-medium text-gold mb-1">
                            E-mail
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                            placeholder="sinu@email.com"
                        />
                    </div>

                    {/* Password Field */}
                    <div>
                        <label className="block text-s font-medium text-gold mb-1">
                            Salasõna
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-transparent border-2 border-[#FFEB00] text-[#FFEB00] hover:bg-[#FFEB00] hover:text-black font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-orbitron uppercase tracking-wider text-sm"
                    >
                        {loading ? 'Sisselogimine...' : 'Logi sisse'}
                    </button>
                </form>
            </div>
        </div>
    )
}