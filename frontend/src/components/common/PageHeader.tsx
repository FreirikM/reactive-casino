/**
 * PageHeader Component
 * Taaskasutatav päise komponent, mida saab kasutada kõigil lehtedel.
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GrLogout } from "react-icons/gr"
import { MdOutlineAccountCircle } from "react-icons/md"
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

    // Kontrollib kas kasutaja on sisse logitud
    useEffect(() => {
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

    // Väljalogimine - kustutab andmed ja suunab avalehele
    const handleLogout = async () => {
        try {
            const token = localStorage.getItem('access_token')

            if (token) {
                // Kutsu backend'i logout endpoint'i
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
            // Kustuta localStorage andmed
            localStorage.removeItem('user')
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')

            // Uuenda olekut
            setIsAuthenticated(false)
            setUser(null)

            // Suuna avalehele
            navigate('/')
        }
    }

    return (
        <>
            <header className="sticky top-0 z-[100] bg-black/50 backdrop-blur-[10px] border-b border-[#FFEB00]/30">
                <div className="container flex justify-between items-center px-6 py-4">
                    {/* Vasak pool - menüü, profiil ja tervitus */}
                    <div className="flex items-center gap-4">
                        {/* Burger menüü */}
                        <div
                            className="cursor-pointer transition-opacity hover:opacity-80"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            <div className="w-6 h-0.5 bg-[#FFEB00] mb-1"></div>
                            <div className="w-6 h-0.5 bg-[#FFEB00] mb-1"></div>
                            <div className="w-6 h-0.5 bg-[#FFEB00]"></div>
                        </div>

                        {/* Profiili nupp - ainult sisselogitud kasutajatele */}
                        {isAuthenticated && (
                            <>
                                <div
                                    className="text-[2rem] text-[#FFEB00] cursor-pointer transition-all hover:invert flex items-center justify-center"
                                    onClick={() => navigate('/account-settings')}
                                    title="Account Settings"
                                >
                                    <MdOutlineAccountCircle />
                                </div>

                                {/* Tervituse tekst */}
                                <div className="text-[#FFEB00] text-base font-medium hidden md:block">
                                    Tere, <span className="text-white font-semibold">{user?.username || user?.first_name}!</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Parem pool - autentimise nupud */}
                    <div className="flex items-center gap-3">
                        {isAuthenticated ? (
                            // Väljalogimise ikoon
                            <div
                                onClick={handleLogout}
                                className="text-2xl text-red-600 cursor-pointer transition-transform hover:scale-130 flex items-center justify-center"
                                title="Logi välja"
                            >
                                <GrLogout />
                            </div>
                        ) : (
                            // Login ja Register nupud
                            <AuthButtons
                                isAuthenticated={isAuthenticated}
                                user={user}
                                onLogout={handleLogout}
                                onLoginOpen={() => setIsLoginOpen(true)}
                                onRegisterOpen={() => setIsRegisterOpen(true)}
                            />
                        )}
                    </div>

                    {/* Burger menüü dropdown */}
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

            {/* Modaalid - haldab PageHeader */}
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