/**
 * LoginModal Component
 *
 * A modal form for user login.
 * Requires email and password.
 */

import { useState } from 'react'
import "../../style/components/common/Modals.css"


interface LoginModalProps {
    isOpen: boolean
    onClose: () => void
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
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
            const response = await fetch('http://localhost:4000/api/auth/login', {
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
            onClick={onClose}
            className="BgDarken"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="CustomFrame"
            >
                <h2 className="p-6">Login</h2>
                <button className="p-6 LogRegButtons" onClick={onClose}>Sule</button>

                <form onSubmit={handleSubmit}>
                    <div className="p-4">
                        <label>E-mail: </label>
                        <input
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ border: '1px solid gold',
                            }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Salasõna: </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    {error && <div>{error}</div>}

                    <button className="p-6 LogRegButtons" type="submit" disabled={loading}>
                        {loading ? 'Login sisse...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    )
}