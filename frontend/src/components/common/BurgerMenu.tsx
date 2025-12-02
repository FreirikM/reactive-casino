import { useNavigate } from 'react-router-dom'

interface BurgerMenuProps {
    isAuthenticated: boolean
    handleLogout: () => void
    setIsLoginOpen: (open: boolean) => void
    setIsRegisterOpen: (open: boolean) => void
}

export default function BurgerMenu({
                                       isAuthenticated,
                                       handleLogout,
                                       setIsLoginOpen,
                                       setIsRegisterOpen,
                                   }: BurgerMenuProps) {
    const navigate = useNavigate()

    return (
        <div className="absolute left-0 top-8 bg-gray-900 border border-yellow-500/30 rounded-lg shadow-lg p-4 space-y-2 text-left min-w-[180px] z-50">
            {isAuthenticated ? (
                <>
                    {/* Authenticated user menu */}
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Töölaud
                    </button>
                    <button
                        onClick={() => navigate('/talcoin-clicker')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        TalCoin
                    </button>
                    <button
                        onClick={() => navigate('/leaderboard')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Leaderboard
                    </button>
                    <button
                        onClick={() => navigate('/blackjack')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Blackjack
                    </button>
                    <button
                        onClick={() => navigate('/roulette')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Rulett
                    </button>
                    <button
                        onClick={() => navigate('/slots')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Slotid
                    </button>

                    {/* Divider */}
                    <div className="border-t border-yellow-500/30 my-2"></div>

                    <button
                        onClick={() => navigate('/tips')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Hea teada
                    </button>
                    <button
                        onClick={() => navigate('/account-settings')}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Konto seaded
                    </button>
                    <button
                        onClick={handleLogout}
                        className="block w-full text-red-400 hover:text-white text-left"
                    >
                        Logi välja
                    </button>
                </>
            ) : (
                <>
                    {/* Non-authenticated user menu */}
                    <button
                        onClick={() => setIsLoginOpen(true)}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Logi sisse
                    </button>
                    <button
                        onClick={() => setIsRegisterOpen(true)}
                        className="block w-full text-yellow-300 hover:text-white text-left"
                    >
                        Registreeru
                    </button>
                </>
            )}
        </div>
    )
}