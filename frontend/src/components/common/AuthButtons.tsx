import React from 'react'

interface AuthButtonsProps {
    isAuthenticated: boolean
    user: any
    onLogout: () => void
    onLoginOpen: () => void
    onRegisterOpen: () => void
}

const AuthButtons: React.FC<AuthButtonsProps> = ({
                                                     isAuthenticated,
                                                     user,
                                                     onLogout,
                                                     onLoginOpen,
                                                     onRegisterOpen,
                                                 }) => {
    return (
        <div className="flex gap-3 justify-end items-center">
            {isAuthenticated ? (
                <>
                    <span className="text-yellow-400">
                        Tere, {user?.username || user?.first_name}!
                    </span>
                    <button
                        onClick={onLogout}
                        className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 transition-colors rounded"
                    >
                        Logi välja
                    </button>
                </>
            ) : (
                <>
                    <button
                        onClick={onLoginOpen}
                        className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                    >
                        Logi sisse
                    </button>
                    <button
                        onClick={onRegisterOpen}
                        className="px-4 py-2 text-white border hover:bg-yellow-400/10 transition-colors"
                    >
                        Registreeru
                    </button>
                </>
            )}
        </div>
    )
}

export default AuthButtons