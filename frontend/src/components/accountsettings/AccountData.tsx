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
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
            <h3 className="text-xl font-bold text-[#FFEB00] mb-4">Konto andmed</h3>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kasutajanimi */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#FFEB00]">Kasutajanimi</label>
                    <div className="text-sm text-white/70 py-1">
                        Praegune: {user.username}
                    </div>
                    <input
                        type="text"
                        className="px-2 py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50 placeholder:text-xs"
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Sisesta uus kasutajanimi"
                    />
                </div>

                {/* Eesnimi */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#FFEB00]">Eesnimi</label>
                    <div className="text-sm text-white/70 py-1">
                        Praegune: {user.first_name}
                    </div>
                    <input
                        type="text"
                        className="px-2 py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50 placeholder:text-xs"
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Sisesta uus eesnimi"
                    />
                </div>

                {/* Perekonnanimi */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#FFEB00]">Perekonnanimi</label>
                    <div className="text-sm text-white/70 py-1">
                        Praegune: {user.last_name}
                    </div>
                    <input
                        type="text"
                        className="px-2 py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50 placeholder:text-xs"
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Sisesta uus perekonnanimi"
                    />
                </div>

                {/* E-mail */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-[#FFEB00]">E-mail</label>
                    <div className="text-sm text-white/70 py-1">
                        Praegune: {user.email}
                    </div>
                    <input
                        type="email"
                        className="px-2 py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50 placeholder:text-xs"
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Sisesta uus e-mail"
                    />
                </div>

                {/* Telefoninumber */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="text-xs font-medium text-[#FFEB00]">Telefoninumber (valikuline)</label>
                    <div className="text-sm text-white/70 py-1">
                        Praegune: {user.phone_number || 'Pole määratud'}
                    </div>
                    <input
                        type="tel"
                        className="px-2 py-2 bg-white/5 border border-[#FFEB00]/30 rounded-md text-white text-sm transition-all focus:outline-none focus:border-[#FFEB00] focus:bg-white/10 placeholder:text-white/50 placeholder:text-xs"
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Sisesta uus telefoninumber"
                    />
                </div>

                {/* Teade */}
                {message && (
                    <div className={`md:col-span-2 px-2 py-2 rounded-md text-xs mt-2 ${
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
                    className="md:col-span-2 px-5 py-2.5 bg-[#FFEB00] text-black font-bold rounded-md cursor-pointer transition-all hover:bg-[#EAB308] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 justify-self-start mt-2"
                    disabled={loading}
                >
                    {loading ? 'Salvestamine...' : 'Salvesta muudatused'}
                </button>
            </form>
        </div>
    )
}