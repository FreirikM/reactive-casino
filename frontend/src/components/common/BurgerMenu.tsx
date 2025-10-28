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
        <div className="absolute left-4 top-14 bg-gray-900 border border-yellow-500/30 rounded-lg shadow-lg p-4 space-y-2 text-left w-50">
            <button
                onClick={() => navigate('/dashboard')}
                className="block w-full text-yellow-300 hover:text-white"
            >
                Töölaud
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
                Rulett
            </button>
            <button
                onClick={() => navigate('/slots')}
                className="block w-full text-yellow-300 hover:text-white"
            >
                Slotid
            </button>


            {isAuthenticated ? (
                <>
                    <button
                        onClick={() => navigate('/account-settings')}
                        className="block w-full text-yellow-300 hover:text-white"
                    >
                        Konto
                    </button>
                    <button
                        onClick={handleLogout}
                        className="block w-full text-red-400 hover:text-white"
                    >
                        Logi välja
                    </button>
                </>
            ) : (
                <>
                    <button
                        onClick={() => setIsLoginOpen(true)}
                        className="block w-full text-yellow-300 hover:text-white"
                    >
                        Logi sisse
                    </button>
                    <button
                        onClick={() => setIsRegisterOpen(true)}
                        className="block w-full text-yellow-300 hover:text-white"
                    >
                        Registreeru
                    </button>
                </>
            )}
        </div>
    )
}