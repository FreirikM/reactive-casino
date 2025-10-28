/**
 * AccountData Component
 *
 * Kuvab kasutaja hetke andmed ja võimaldab neid uuendada
 */

import { useState, useEffect } from 'react'
import '@/style/components/accountsettings/AccountData.css'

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

            const response = await fetch('http://localhost:4000/api/user/update', {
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
        return <div className="account-data">Laadimine...</div>
    }

    return (
        <div className="account-data">
            <h3 className="account-data__title">Konto andmed</h3>

            <form onSubmit={handleSubmit} className="account-data__form">
                {/* Kasutajanimi */}
                <div className="account-data__field">
                    <label className="account-data__label">Kasutajanimi</label>
                    <div className="account-data__current-value">
                        Praegune: {user.username}
                    </div>
                    <input
                        type="text"
                        className="account-data__input"
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Sisesta uus kasutajanimi"
                    />
                </div>

                {/* Eesnimi */}
                <div className="account-data__field">
                    <label className="account-data__label">Eesnimi</label>
                    <div className="account-data__current-value">
                        Praegune: {user.first_name}
                    </div>
                    <input
                        type="text"
                        className="account-data__input"
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Sisesta uus eesnimi"
                    />
                </div>

                {/* Perekonnanimi */}
                <div className="account-data__field">
                    <label className="account-data__label">Perekonnanimi</label>
                    <div className="account-data__current-value">
                        Praegune: {user.last_name}
                    </div>
                    <input
                        type="text"
                        className="account-data__input"
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Sisesta uus perekonnanimi"
                    />
                </div>

                {/* E-mail */}
                <div className="account-data__field">
                    <label className="account-data__label">E-mail</label>
                    <div className="account-data__current-value">
                        Praegune: {user.email}
                    </div>
                    <input
                        type="email"
                        className="account-data__input"
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Sisesta uus e-mail"
                    />
                </div>

                {/* Telefoninumber */}
                <div className="account-data__field">
                    <label className="account-data__label">Telefoninumber (valikuline)</label>
                    <div className="account-data__current-value">
                        Praegune: {user.phone_number || 'Pole määratud'}
                    </div>
                    <input
                        type="tel"
                        className="account-data__input"
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Sisesta uus telefoninumber"
                    />
                </div>

                {/* Teade */}
                {message && (
                    <div className={`account-data__message account-data__message--${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* Salvesta nupp */}
                <button
                    type="submit"
                    className="account-data__button"
                    disabled={loading}
                >
                    {loading ? 'Salvestamine...' : 'Salvesta muudatused'}
                </button>
            </form>
        </div>
    )
}