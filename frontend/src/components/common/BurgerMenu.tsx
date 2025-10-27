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
    )
}