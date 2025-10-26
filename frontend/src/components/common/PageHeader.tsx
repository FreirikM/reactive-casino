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
                    <div className="flex gap-3 justify-end items-center">
                        {isAuthenticated ? (
                            // Authenticated user - show user info and logout
                            <>
                                <span className="text-yellow-400">
                                    Hi, {user?.username || user?.first_name}!
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 transition-colors rounded"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            // Unauthenticated user - show login and register
                            <>
                                <button
                                    onClick={() => setIsLoginOpen(true)}
                                    className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                                >
                                    Login
                                </button>
                                <button
                                    onClick={() => setIsRegisterOpen(true)}
                                    className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                                >
                                    Register
                                </button>
                            </>
                        )}
                    </div>
                    {menuOpen && (
                        <div className="absolute left-4 top-14 bg-gray-900 border border-yellow-500/30 rounded-lg shadow-lg p-4 space-y-2 text-left w-40">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="block w-full text-yellow-300 hover:text-white"
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="block w-full text-yellow-300 hover:text-white"
                            >
                                Avaleht
                            </button>
                            <button
                                onClick={() => navigate('/blackjack')}
                                className="block w-full text-yellow-300 hover:text-white"
                            >
                                Blackjack
                            </button>

                            <button
                                onClick={() => navigate('/roulette')}
                                className="block w-full text-yellow-300 hover:text-white"
                            >
                                Roulette
                            </button>
                            <button
                                onClick={() => navigate('/slots')}
                                className="block w-full text-yellow-300 hover:text-white"
                            >
                                Slots
                            </button>
                            {isAuthenticated ? (
                                <button
                                    onClick={handleLogout}
                                    className="block w-full text-red-400 hover:text-white"
                                >
                                    Logout
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setIsLoginOpen(true)}
                                        className="block w-full text-yellow-300 hover:text-white"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => setIsRegisterOpen(true)}
                                        className="block w-full text-yellow-300 hover:text-white"
                                    >
                                        Register
                                    </button>
                                </>
                            )}
                        </div>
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