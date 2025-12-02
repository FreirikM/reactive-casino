import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GrLogout } from "react-icons/gr"
import { MdOutlineAccountCircle } from "react-icons/md"
import LoginModal from './LoginModal'
import RegisterModal from './RegisterModal'
import BurgerMenu from './BurgerMenu'
import AuthButtons from './AuthButtons'
import { UserDataService } from '@/services/userData.service'
import { AuthService } from '@/services/auth.service'

export default function PageHeader() {
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [talCoinAmount, setTalCoinAmount] = useState<number>(0)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const navigate = useNavigate()

    // Load cached user data and validate session on mount
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('access_token')

            if (!token) {
                setIsAuthenticated(false)
                setUser(null)
                return
            }

            // Proovi laadida cache'ist kohe (kiire UX)
            const cachedData = UserDataService.getCurrentData()
            if (cachedData) {
                setIsAuthenticated(true)
                setUser(cachedData.profile)
                setTalCoinAmount(cachedData.talcoin.amount)
            }

            // Valideeri sessioon taustal
            const isValid = await AuthService.validateSession()
            
            if (!isValid) {
                // Sessioon aegunud - puhasta ja näita sisselogimata olekut
                setIsAuthenticated(false)
                setUser(null)
                setTalCoinAmount(0)
                return
            }

            // Kui cache oli tühi aga sessioon kehtib, laadi andmed
            if (!cachedData) {
                try {
                    const userData = await UserDataService.initialize()
                    setIsAuthenticated(true)
                    setUser(userData.profile)
                    setTalCoinAmount(userData.talcoin.amount)
                } catch (error) {
                    console.error('Failed to load user data:', error)
                    AuthService.clearSession()
                    setIsAuthenticated(false)
                }
            }
        }

        initializeAuth()

        // Listen for updates (from games, clicks, etc.)
        const handleUpdate = (e: Event) => {
            const customEvent = e as CustomEvent
            const updatedData = customEvent.detail
            setUser(updatedData.profile)
            setTalCoinAmount(updatedData.talcoin.amount)
        }
        window.addEventListener('user-data-update', handleUpdate)

        // Listen for session expiry
        const handleSessionExpired = () => {
            setIsAuthenticated(false)
            setUser(null)
            setTalCoinAmount(0)
        }
        window.addEventListener('auth-session-expired', handleSessionExpired)

        return () => {
            window.removeEventListener('user-data-update', handleUpdate)
            window.removeEventListener('auth-session-expired', handleSessionExpired)
        }
    }, [])

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem('access_token')

            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL}/api/user/logout`, {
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
            // Puhasta sessioon (kasutab AuthService'i)
            AuthService.clearSession()

            setIsAuthenticated(false)
            setUser(null)
            setTalCoinAmount(0)

            navigate('/')
        }
    }

    return (
        <>
            <header className="sticky top-0 z-100 bg-black/50 backdrop-blur-[10px] border-b border-[#FFEB00]/30">
                <div className="max-w-[1400px] mx-auto flex justify-between items-center px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                    {/* Vasak pool */}
                    <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                        {/* Burger menu wrapper - relative positioning for dropdown */}
                        <div className="relative">
                            <div
                                className="cursor-pointer transition-opacity hover:opacity-80"
                                onClick={() => setMenuOpen(!menuOpen)}
                            >
                                <div className="w-5 sm:w-6 h-0.5 bg-[#FFEB00] mb-1"></div>
                                <div className="w-5 sm:w-6 h-0.5 bg-[#FFEB00] mb-1"></div>
                                <div className="w-5 sm:w-6 h-0.5 bg-[#FFEB00]"></div>
                            </div>

                            {menuOpen && (
                                <BurgerMenu
                                    isAuthenticated={isAuthenticated}
                                    handleLogout={handleLogout}
                                    setIsLoginOpen={setIsLoginOpen}
                                    setIsRegisterOpen={setIsRegisterOpen}
                                />
                            )}
                        </div>

                        {isAuthenticated && (
                            <>
                                <div
                                    className="text-[1.5rem] sm:text-[2rem] text-[#FFEB00] cursor-pointer transition-all hover:invert flex items-center justify-center"
                                    onClick={() => navigate('/account-settings')}
                                    title="Account Settings"
                                >
                                    <MdOutlineAccountCircle />
                                </div>

                                <div className="text-[#FFEB00] text-sm sm:text-base font-medium hidden md:block">
                                    Tere, <span className="text-white font-semibold">{user?.username || user?.first_name}!</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Parem pool */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {isAuthenticated ? (
                            <>
                                <div
                                    className="flex items-center gap-1.5 sm:gap-2 bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 cursor-pointer hover:bg-black/80 transition-all"
                                    onClick={() => navigate('/talcoin-clicker')}
                                    title="Mine TalCoin lehele"
                                >
                                    <img
                                        src="/images/TalCoin.png"
                                        alt="TalCoin"
                                        className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                                    />
                                    <span className="text-[#FFEB00] font-bold text-base sm:text-lg">
                                        {talCoinAmount.toLocaleString()}
                                    </span>
                                </div>

                                <div
                                    onClick={handleLogout}
                                    className="text-xl sm:text-2xl text-red-600 cursor-pointer transition-transform hover:scale-130 flex items-center justify-center"
                                    title="Logi välja"
                                >
                                    <GrLogout />
                                </div>
                            </>
                        ) : (
                            <AuthButtons
                                isAuthenticated={isAuthenticated}
                                user={user}
                                onLogout={handleLogout}
                                onLoginOpen={() => setIsLoginOpen(true)}
                                onRegisterOpen={() => setIsRegisterOpen(true)}
                            />
                        )}
                    </div>

                </div>
            </header>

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