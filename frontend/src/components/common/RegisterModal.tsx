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
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess(false)

        // Validate passwords match
        if (password !== confirmPassword) {
            setError('Salasõnad ei kattu')
            return
        }

        // Validate password length
        if (password.length < 6) {
            setError('Salasõna peab olema vähemalt 6 tähemärki pikk')
            return
        }

        // Validate password strength (matches backend requirements)
        if (!/[a-zA-Z]/.test(password)) {
            setError('Salasõna peab sisaldama vähemalt ühte tähte')
            return
        }

        if (!/[\d!@#$%^&*(),.?":{}|<>]/.test(password)) {
            setError('Salasõna peab sisaldama vähemalt ühte numbrit või erimärki')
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
                setSuccess(true)
                console.log('Registered user:', data.user)

                // Clear form
                setUsername('')
                setFirstName('')
                setLastName('')
                setEmail('')
                setPhoneNumber('')
                setPassword('')
                setConfirmPassword('')

                // Close modal after showing success message
                setTimeout(() => {
                    onClose()
                }, 2000)
            } else {
                // Registration failed
                setError(data.message || 'Registreerimine ebaõnnestus')
            }
        } catch (err: any) {
            setError('Ühenduse viga: ' + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999] backdrop-blur-sm p-3 sm:p-4"
            onClick={onClose}
        >
            <div
                className="bg-gradient-to-br from-deep-navy to-royal-blue border-2 border-gold/40 rounded-2xl p-5 sm:p-6 md:p-7 w-full max-w-md shadow-2xl max-h-[95vh] overflow-y-auto animate-in fade-in zoom-in duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-5 sm:mb-6">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gold font-orbitron">Registreeru</h2>
                    <button
                        className="text-gray-400 hover:text-white text-2xl sm:text-3xl transition-colors hover:rotate-90 duration-300 flex-shrink-0 ml-2"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                    {/* Single column grid for form fields */}
                    <div className="space-y-3.5 sm:space-y-4">
                        {/* Username */}
                        <div>
                            <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                Kasutajanimi
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="kasutajanimi"
                                />
                            </div>
                        </div>

                        {/* First Name & Last Name - Two column grid */}
                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            {/* First Name */}
                            <div>
                                <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                    Eesnimi
                                </label>
                                <input
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required
                                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="Eesnimi"
                                />
                            </div>

                            {/* Last Name */}
                            <div>
                                <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                    Perekonnanimi
                                </label>
                                <input
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required
                                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="Perekonnanimi"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                E-mail
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                    </svg>
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="sinu@email.com"
                                />
                            </div>
                        </div>

                        {/* Phone Number */}
                        <div>
                            <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                <span>Telefoni number </span>
                                <span className="text-xs sm:text-sm font-normal text-gold/70">(valikuline)</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <input
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="+372 5XXX XXXX"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                Salasõna
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center text-gold/60 hover:text-gold transition-colors"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? (
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-gold/60">Vähemalt 6 tähemärki, üks täht ja üks number/erimärk</p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm sm:text-base font-semibold text-gold mb-1.5">
                                Kinnita salasõna
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gold/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 bg-black/30 border-2 border-gold/30 rounded-lg text-white text-sm sm:text-base placeholder-gray-400 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center text-gold/60 hover:text-gold transition-colors"
                                    aria-label="Toggle confirm password visibility"
                                >
                                    {showConfirmPassword ? (
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Success Message */}
                    {success && (
                        <div className="bg-green-500/20 border-2 border-green-500 text-green-200 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base animate-in slide-in-from-top duration-300">
                            <div className="flex items-center gap-2">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs sm:text-sm leading-tight">Registreerimine õnnestus! Tere tulemast! Saad nüüd sisse logida.</span>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-500/20 border-2 border-red-500 text-red-200 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base animate-in slide-in-from-top duration-300">
                            <div className="flex items-center gap-2">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs sm:text-sm leading-tight">{error}</span>
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || success}
                        className="w-full bg-transparent border-2 border-[#FFEB00] text-[#FFEB00] hover:bg-[#FFEB00] hover:text-black font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-orbitron uppercase tracking-wider text-sm sm:text-base shadow-lg hover:shadow-[#FFEB00]/50 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span className="text-xs sm:text-sm">Registreerimine...</span>
                            </span>
                        ) : success ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs sm:text-sm">Õnnestus!</span>
                            </span>
                        ) : 'Registreeri'}
                    </button>
                </form>
            </div>
        </div>
    )
}