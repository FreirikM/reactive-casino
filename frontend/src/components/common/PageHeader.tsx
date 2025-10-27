/**
 * PageHeader Component
 *
 * A reusable header component that can be used across all pages.
 * Manages its own modal state - no props needed!
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import LoginModal from './LoginModal'
import RegisterModal from './RegisterModal'
import BurgerMenu from './BurgerMenu'
import AuthButtons from './AuthButtons'

export default function PageHeader() {
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        // Check if user is logged in
        const userData = localStorage.getItem('user')
        const token = localStorage.getItem('access_token')

        if (userData && token) {
            setIsAuthenticated(true)
            setUser(JSON.parse(userData))
        } else {
            setIsAuthenticated(false)
            setUser(null)
        }
    }, [])

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem('access_token')

            if (token) {
                // Call backend logout endpoint
                await fetch('http://localhost:4000/api/user/logout', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                })
            }
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            // Clear localStorage regardless of API call success
            localStorage.removeItem('user')
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')

            // Update state
            setIsAuthenticated(false)
            setUser(null)

            // Redirect to home
            navigate('/')
        }
    }

    return (
        <>
            <header className="relative">
                <div className="container">
                    <div
                        className="absolute left-4 top-4 cursor-pointer z-50"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        <div className="w-6 h-0.5 bg-yellow-400 mb-1"></div>
                        <div className="w-6 h-0.5 bg-yellow-400 mb-1"></div>
                        <div className="w-6 h-0.5 bg-yellow-400"></div>
                    </div>
                    {/* Authentication Buttons */}
                    <AuthButtons
                        isAuthenticated={isAuthenticated}
                        user={user}
                        onLogout={handleLogout}
                        onLoginOpen={() => setIsLoginOpen(true)}
                        onRegisterOpen={() => setIsRegisterOpen(true)}
                    />

                    {menuOpen && (
                        <BurgerMenu
                            isAuthenticated={isAuthenticated}
                            handleLogout={handleLogout}
                            setIsLoginOpen={setIsLoginOpen}
                            setIsRegisterOpen={setIsRegisterOpen}
                        />
                    )}
                </div>
            </header>

            {/* Modals - managed by PageHeader */}
            <LoginModal
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
            />
            <RegisterModal
                isOpen={isRegisterOpen}
                onClose={() => setIsRegisterOpen(false)}
            />
        </>
    )
}