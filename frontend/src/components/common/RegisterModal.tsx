/**
 * RegisterModal Component
 *
 * A modal form for user registration.
 * Requires: username, first name, last name, email, phone number (optional), and password.
 */

import { useState } from 'react'
import "../../style/components/common/Modals.css"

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
            const response = await fetch('http://localhost:4000/api/auth/register', {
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
            onClick={onClose}
            className="BgDarken"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="CustomFrame"
            >
                <h2 className="p-6">Register</h2>
                <button className="p-6 LogRegButtons" onClick={onClose}>Sule</button>

                <form onSubmit={handleSubmit}>
                    <div className="p-4">
                        <label>Kasutaja nimi: </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Eesnimi: </label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Perekonnanimi: </label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>E-mail: </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Telefoni number (valikuline): </label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Salasõna: </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    <div className="p-4">
                        <label>Kinnita salasõna: </label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            style={{ border: '1px solid gold' }}
                        />
                    </div>

                    {error && <div>{error}</div>}

                    <button className="p-6 LogRegButtons" type="submit" disabled={loading}>
                        {loading ? 'Registering...' : 'Registreeri'}
                    </button>
                </form>
            </div>
        </div>
    )
}