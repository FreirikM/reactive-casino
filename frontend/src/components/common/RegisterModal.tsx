/**
 * RegisterModal Component
 *
 * A modal form for user registration.
 * Requires: username, first name, last name, email, phone number (optional), and password.
 */

import { useState } from 'react'

interface RegisterModalProps {
    isOpen: boolean
    onClose: () => void
}

export default function RegisterModal({ isOpen, onClose }: RegisterModalProps) {
    const [username, setUsername] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        // Validate passwords match
        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        // Validate password length
        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        setLoading(true)

        try {
            // Call the registration API endpoint
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    phoneNumber: phoneNumber || null,
                    password: password
                })
            })

            const data = await response.json()

            // Check if registration was successful
            if (response.ok) {
                // Success!
                alert(`Registration successful! Welcome ${data.user.username}! You can now login.`)
                console.log('Registered user:', data.user)

                // Clear form and close modal
                setUsername('')
                setFirstName('')
                setLastName('')
                setEmail('')
                setPhoneNumber('')
                setPassword('')
                setConfirmPassword('')
                onClose()
            } else {
                // Registration failed
                setError(data.message || 'Registration failed')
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
                className="bg-gradient-to-br from-deep-navy to-royal-blue border-2 border-gold/30 rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gold font-orbitron">Registreeru</h2>
                    <button
                        className="text-gray-400 hover:text-white text-2xl transition-colors"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Sinlge column grid for form fields */}
                    <div className="space-y-4">
                        {/* Username */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Kasutajanimi
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="kasutajanimi"
                            />
                        </div>

                        {/* First Name */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Eesnimi
                            </label>
                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                required
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="Eesnimi"
                            />
                        </div>

                        {/* Last Name */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Perekonnanimi
                            </label>
                            <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                required
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="Perekonnanimi"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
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

                        {/* Phone Number */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Telefoni number (valikuline)
                            </label>
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="+372 5XXX XXXX"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Salasõna
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-xs font-medium text-gold mb-1">
                                Kinnita salasõna
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="w-full px-3 py-2 bg-black/30 border border-gold/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
                                placeholder="••••••••"
                            />
                        </div>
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
                        {loading ? 'Registreerimine...' : 'Registreeri'}
                    </button>
                </form>
            </div>
        </div>
    )
}