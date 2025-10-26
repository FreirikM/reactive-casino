import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LoginModal from '/src/components/common/LoginModal.tsx'
import RegisterModal from '/src/components/common/RegisterModal.tsx'

export default function Home() {
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)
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

    const BottomTicker: React.FC = () => {
        const TickerText = "🔥 Proovi oma õnne! 🚀 Erinevad soodustused iga nädal! 💬 Jaga seda lehte oma sõpradele! ⚡ Ehitatud React'i ja Tailwind'iga"
        return (
            <div className="fixed bottom-0 left-0 w-full overflow-hidden bg-gray-900 text-white py-2">
                <div className="flex whitespace-nowrap animate-marquee text-lg font-medium">
                    <span className="mx-8">{TickerText}</span>
                    <span className="mx-8">{TickerText}</span>
                    <span className="mx-8">{TickerText}</span>
                    <span className="mx-8">{TickerText}</span>
                </div>
                <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
            </div>
        );
    };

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
        <div className="relative min-h-screen">
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(/images/reno_casino.jpg)`,
                    zIndex: -1
                }}
            />
            {/* Introduction text */}
            <div className="relative z-20 p-20">
                <h1 className="text-6xl font-bold text-center">Eesti parim tudengite online</h1>
                <h2 className="text-8xl font-bold text-center p-2">Kasiino</h2>
            </div>
            {/* Available games  */}
            <div>
                <h1 className="text-4xl text-center p-5">Hetkel olemasolevad mängud</h1>
                <div className="grid grid-cols-3 gap-1 p-6 justify-center">
                    <div className="group overflow-hidden rounded-lg hover:scale-125 transition duration-300 ease-in-out">
                        <img src="/images/how-to-play-blackjack-lead.jpg" alt="Gallery Image"
                             className="mx-auto w-xl h-xl"/>
                        <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Blackjack</h1>
                    </div>
                    <div className="group overflow-hidden rounded-lg hover:scale-125 transition duration-300 ease-in-out">
                        <img src="/images/Roulette_header_2750x1600_jsg1ap.jpg" alt="Gallery Image"
                             className="mx-auto w-xl h-xl"/>
                        <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Rulett</h1>
                    </div>
                    <div className="group overflow-hidden rounded-lg hover:scale-125 transition duration-300 ease-in-out">
                        <img src="/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg" alt="Gallery Image"
                             className="mx-auto w-xl h-xl"/>
                        <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Slots</h1>
                    </div>
                </div>
            </div>
            {/* Log in and registration options */}
            <div className="text-4xl text-center">
                <h1 className="p-3">Kasutaja juba olemas?</h1>
                <button
                    id="loginbutton"
                    onClick={() => setIsLoginOpen(true)}
                    className="px-4 py-3 text-white border hover:bg-yellow-400/10 transition-colors"
                    >
                    Login
                </button>
                <h2 className="p-3">Oled uus?</h2>
                <button
                    id="registerbutton"
                    onClick={() => setIsRegisterOpen(true)}
                    className="px-4 py-3 text-white border hover:bg-yellow-400/10 transition-colors"
                >
                    Register
                </button>
                {/* Modals */}
                <LoginModal
                    isOpen={isLoginOpen}
                    onClose={() => setIsLoginOpen(false)}
                />
                <RegisterModal
                    isOpen={isRegisterOpen}
                    onClose={() => setIsRegisterOpen(false)}
                />
            </div>
            <BottomTicker />
        </div>
    )
}