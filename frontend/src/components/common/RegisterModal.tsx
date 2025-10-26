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
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 9999
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    backgroundColor: 'royalblue',
                    padding: '30px',
                    borderRadius: '8px',
                    maxHeight: '90vh',
                    overflow: 'auto'
                }}
            >
                <h2>Register</h2>
                <button onClick={onClose}>Close</button>

                <form onSubmit={handleSubmit}>
                    <div>
                        <label>Username *</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>First Name *</label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>Last Name *</label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>Email *</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>Phone Number (optional)</label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>Password *</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    <div>
                        <label>Confirm Password *</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            style={{ border: '1px solid black' }}
                        />
                    </div>

                    {error && <div>{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>
            </div>
        </div>
    )
}