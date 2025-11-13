/**
 * AccountData Component
 *
 * Kuvab kasutaja hetke andmed ja võimaldab neid uuendada
 */

import { useState, useEffect } from 'react'

export default function AccountData() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    // Vormiväljade olekud
    const [username, setUsername] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')

    // Laadi kasutaja andmed localStorage'ist
    useEffect(() => {
        const userData = localStorage.getItem('user')
        if (userData) {
            const parsedUser = JSON.parse(userData)
            setUser(parsedUser)

            // Täida vormid praeguste andmetega
            setUsername(parsedUser.username || '')
            setFirstName(parsedUser.first_name || '')
            setLastName(parsedUser.last_name || '')
            setEmail(parsedUser.email || '')
            setPhoneNumber(parsedUser.phone_number || '')
        }
    }, [])

    // Uuenda kasutaja andmeid
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage(null)

        try {
            const token = localStorage.getItem('access_token')

            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/user/update`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    firstName,
                    lastName,
                    email,
                    phoneNumber: phoneNumber || null,
                })
            })

            const data = await response.json()

            if (response.ok) {
                // Uuenda localStorage ja olekut
                localStorage.setItem('user', JSON.stringify(data.user))
                setUser(data.user)
                setMessage({ type: 'success', text: 'Andmed edukalt uuendatud!' })
            } else {
                setMessage({ type: 'error', text: data.error || 'Andmete uuendamine ebaõnnestus' })
            }
        } catch (error) {
            console.error('Update error:', error)
            setMessage({ type: 'error', text: 'Viga andmete uuendamisel' })
        } finally {
            setLoading(false)
        }
    }

    if (!user) {
        return <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6">Laadimine...</div>
    }

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Account Info Display */}
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
                <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-3 sm:mb-4">📊 Konto informatsioon</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                    <div className="bg-white/5 rounded-md p-3">
                        <div className="text-white/60 text-xs mb-1">Kasutajanimi</div>
                        <div className="text-white font-semibold">{user.username}</div>
                    </div>
                    <div className="bg-white/5 rounded-md p-3">
                        <div className="text-white/60 text-xs mb-1">E-mail</div>
                        <div className="text-white font-semibold">{user.email}</div>
                    </div>
                    {user.created_at && (
                        <div className="bg-white/5 rounded-md p-3">
                            <div className="text-white/60 text-xs mb-1">Konto loodud</div>
                            <div className="text-white font-semibold">{new Date(user.created_at).toLocaleDateString('et-EE')}</div>
                        </div>
                    )}
                    {user.last_login && (
                        <div className="bg-white/5 rounded-md p-3">
                            <div className="text-white/60 text-xs mb-1">Viimane sisenemine</div>
                            <div className="text-white font-semibold">{new Date(user.last_login).toLocaleDateString('et-EE')}</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Profile */}
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
                <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-3 sm:mb-4">✏️ Muuda profiili</h3>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {/* Kasutajanimi */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Kasutajanimi</label>
                    <input
                        type="text"
                        value={username}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50"
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Uus kasutajanimi"
                    />
                </div>

                {/* Eesnimi */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Eesnimi</label>
                    <input
                        type="text"
                        value={firstName}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50"
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Uus eesnimi"
                    />
                </div>

                {/* Perekonnanimi */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Perekonnanimi</label>
                    <input
                        type="text"
                        value={lastName}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50"
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Uus perekonnanimi"
                    />
                </div>

                {/* E-mail */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">E-mail</label>
                    <input
                        type="email"
                        value={email}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50"
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Uus e-mail"
                    />
                </div>

                {/* Telefoninumber */}
                <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Telefoninumber (valikuline)</label>
                    <input
                        type="tel"
                        value={phoneNumber}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50"
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Uus telefoninumber"
                    />
                </div>

                {/* Teade */}
                {message && (
                    <div className={`md:col-span-2 px-3 py-2.5 rounded-md text-xs sm:text-sm mt-2 ${
                        message.type === 'success'
                            ? 'bg-green-500/20 border border-green-500 text-green-200'
                            : 'bg-red-500/20 border border-red-500 text-red-200'
                    }`}>
                        {message.text}
                    </div>
                )}

                {/* Salvesta nupp */}
                <button
                    type="submit"
                    className="md:col-span-2 px-5 py-3 sm:py-2.5 bg-[#FFEB00] text-black font-bold rounded-md cursor-pointer transition-all hover:bg-[#EAB308] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 justify-self-start mt-2 text-sm sm:text-base"
                    disabled={loading}
                >
                    {loading ? 'Salvestamine...' : '💾 Salvesta muudatused'}
                </button>
            </form>
            </div>

            {/* Password Change Section */}
            <PasswordChange />

            {/* Danger Zone - Account Deletion */}
            <DeleteAccount />
        </div>
    )
}

/**
 * Password Change Component
 */
function PasswordChange() {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    const [passwordStrength, setPasswordStrength] = useState(0)

    // Calculate password strength
    const calculatePasswordStrength = (password: string) => {
        let strength = 0
        if (password.length >= 8) strength++
        if (password.length >= 12) strength++
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
        if (/\d/.test(password)) strength++
        if (/[^a-zA-Z\d]/.test(password)) strength++
        return strength
    }

    const handlePasswordChange = (e: string) => {
        setNewPassword(e)
        setPasswordStrength(calculatePasswordStrength(e))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMessage(null)

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            setMessage({ type: 'error', text: 'Palun täida kõik väljad' })
            return
        }

        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Uued paroolid ei kattu' })
            return
        }

        if (newPassword.length < 8) {
            setMessage({ type: 'error', text: 'Parool peab olema vähemalt 8 tähemärki pikk' })
            return
        }

        setLoading(true)

        try {
            const token = localStorage.getItem('access_token')

            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/user/change-password`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                })
            })

            const data = await response.json()

            if (response.ok) {
                setMessage({ type: 'success', text: 'Parool edukalt muudetud!' })
                setCurrentPassword('')
                setNewPassword('')
                setConfirmPassword('')
                setPasswordStrength(0)
            } else {
                setMessage({ type: 'error', text: data.error || 'Parooli muutmine ebaõnnestus' })
            }
        } catch (error) {
            console.error('Password change error:', error)
            setMessage({ type: 'error', text: 'Viga parooli muutmisel' })
        } finally {
            setLoading(false)
        }
    }

    const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-green-500']
    const strengthLabels = ['Väga nõrk', 'Nõrk', 'Keskmine', 'Hea', 'Tugev']

    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-3 sm:mb-4">🔒 Muuda parooli</h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:gap-4 max-w-2xl">
                {/* Current Password */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Praegune parool</label>
                    <input
                        type="password"
                        value={currentPassword}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10"
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Sisesta praegune parool"
                    />
                </div>

                {/* New Password */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Uus parool</label>
                    <input
                        type="password"
                        value={newPassword}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10"
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        placeholder="Sisesta uus parool"
                    />
                    {/* Password Strength Indicator */}
                    {newPassword && (
                        <div className="space-y-1">
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <div
                                        key={i}
                                        className={`h-1 flex-1 rounded-full transition-colors ${
                                            i < passwordStrength ? strengthColors[passwordStrength - 1] : 'bg-gray-600'
                                        }`}
                                    />
                                ))}
                            </div>
                            {passwordStrength > 0 && (
                                <p className="text-xs text-white/60">
                                    Parooli tugevus: <span className="font-semibold">{strengthLabels[passwordStrength - 1]}</span>
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs sm:text-sm font-medium text-[#FFEB00]">Kinnita uus parool</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        className="px-3 py-2.5 sm:py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10"
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Kinnita uus parool"
                    />
                </div>

                {/* Message */}
                {message && (
                    <div className={`px-3 py-2.5 rounded-md text-xs sm:text-sm ${
                        message.type === 'success'
                            ? 'bg-green-500/20 border border-green-500 text-green-200'
                            : 'bg-red-500/20 border border-red-500 text-red-200'
                    }`}>
                        {message.text}
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    className="px-5 py-3 sm:py-2.5 bg-[#FFEB00] text-black font-bold rounded-md cursor-pointer transition-all hover:bg-[#EAB308] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 justify-self-start text-sm sm:text-base"
                    disabled={loading}
                >
                    {loading ? 'Muutmine...' : '🔐 Muuda parooli'}
                </button>
            </form>
        </div>
    )
}

/**
 * Delete Account Component
 */
function DeleteAccount() {
    const [showModal, setShowModal] = useState(false)
    const [confirmUsername, setConfirmUsername] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [understood, setUnderstood] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const user = JSON.parse(localStorage.getItem('user') || '{}')

    const handleDelete = async () => {
        setError('')

        // Validation
        if (!understood) {
            setError('Palun kinnita, et sa mõistad tagajärgi')
            return
        }

        if (confirmUsername !== user.username) {
            setError('Kasutajanimi ei kattu')
            return
        }

        if (!confirmPassword) {
            setError('Palun sisesta parool kinnituseks')
            return
        }

        setLoading(true)

        try {
            const token = localStorage.getItem('access_token')
            console.log('[DELETE] Token from localStorage:', token ? `${token.substring(0, 20)}...` : 'null')
            console.log('[DELETE] API URL:', import.meta.env.VITE_API_URL)

            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/user/delete`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: confirmUsername,
                    password: confirmPassword,
                })
            })
            
            console.log('[DELETE] Response status:', response.status)

            const data = await response.json()

            if (response.ok) {
                // Clear all data
                localStorage.clear()
                // Redirect to home
                window.location.href = '/'
            } else {
                setError(data.error || 'Konto kustutamine ebaõnnestus')
            }
        } catch (error) {
            console.error('Delete account error:', error)
            setError('Viga konto kustutamisel')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="bg-red-950/40 backdrop-blur-[10px] border border-red-500/50 rounded-lg p-4 sm:p-6 w-full">
                <h3 className="text-lg sm:text-xl font-bold text-red-400 mb-3 sm:mb-4">⚠️ Ohtlik tsoon</h3>
                <p className="text-sm sm:text-base text-white/80 mb-4">
                    Konto kustutamisel kustutatakse kõik sinu andmed jäädavalt. Seda tegevust ei saa tagasi võtta.
                </p>
                <button
                    onClick={() => setShowModal(true)}
                    className="px-5 py-3 sm:py-2.5 bg-red-600 text-white font-bold rounded-md cursor-pointer transition-all hover:bg-red-700 hover:-translate-y-0.5 text-sm sm:text-base"
                >
                    🗑️ Kustuta konto
                </button>
            </div>

            {/* Deletion Confirmation Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
                    <div className="bg-gradient-to-b from-gray-900 to-gray-800 border-2 border-red-500 rounded-xl shadow-2xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-red-400 mb-4">⚠️ Kustuta konto</h2>
                        
                        <div className="space-y-4 mb-6">
                            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                                <p className="text-sm text-white/90">
                                    <strong>Hoiatus:</strong> See tegevus kustutab:
                                </p>
                                <ul className="text-sm text-white/80 mt-2 space-y-1 list-disc list-inside">
                                    <li>Kõik sinu konto andmed</li>
                                    <li>Kogu sinu TalCoini saldo</li>
                                    <li>Mängu ajaloo ja statistika</li>
                                    <li>Kõik seotud andmed</li>
                                </ul>
                            </div>

                            {/* Checkbox */}
                            <label className="flex items-start gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={understood}
                                    onChange={(e) => setUnderstood(e.target.checked)}
                                    className="mt-1 w-4 h-4"
                                />
                                <span className="text-sm text-white/90">
                                    Ma mõistan, et see tegevus on jäädav ja seda ei saa tagasi võtta
                                </span>
                            </label>

                            {/* Username confirmation */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs sm:text-sm font-medium text-red-400">
                                    Kinnita kasutajanimi: <strong>{user.username}</strong>
                                </label>
                                <input
                                    type="text"
                                    value={confirmUsername}
                                    className="px-3 py-2 bg-white/5 border border-red-500/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-red-500"
                                    onChange={(e) => setConfirmUsername(e.target.value)}
                                    placeholder="Sisesta kasutajanimi"
                                />
                            </div>

                            {/* Password confirmation */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs sm:text-sm font-medium text-red-400">Kinnita parool</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    className="px-3 py-2 bg-white/5 border border-red-500/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-red-500"
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Sisesta parool"
                                />
                            </div>

                            {/* Error message */}
                            {error && (
                                <div className="px-3 py-2 bg-red-500/20 border border-red-500 text-red-200 rounded-md text-xs sm:text-sm">
                                    {error}
                                </div>
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={() => {
                                    setShowModal(false)
                                    setConfirmUsername('')
                                    setConfirmPassword('')
                                    setUnderstood(false)
                                    setError('')
                                }}
                                className="flex-1 px-4 py-2.5 bg-gray-700 text-white font-bold rounded-md hover:bg-gray-600 transition-colors"
                                disabled={loading}
                            >
                                Tühista
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-bold rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={loading || !understood || confirmUsername !== user.username || !confirmPassword}
                            >
                                {loading ? 'Kustutamine...' : 'Jah, kustuta minu konto'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}