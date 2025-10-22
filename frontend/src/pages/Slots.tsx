import { Link } from 'react-router-dom'

export default function Slots() {
    return (
        <div className="relative min-h-screen">
            {/* Background image layer with reduced brightness */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg)`,
                    zIndex: -1
                }}
            />

            {/* Navigation */}
            <header className="relative z-10 border-b border-purple-500/30 backdrop-blur-sm bg-black/20">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-2xl">
                            🎰
                        </div>
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                            Royal Casino
                        </h1>
                    </Link>

                    <nav className="hidden md:flex gap-6">
                        <Link to="/" className="hover:text-yellow-400 transition-colors">Home</Link>
                        <Link to="/slots" className="hover:text-yellow-400 transition-colors">Slots</Link>
                        <Link to="/blackjack" className="hover:text-yellow-400 transition-colors">Blackjack</Link>
                        <Link to="/rulett" className="hover:text-yellow-400 transition-colors">Roulette</Link>
                    </nav>
                </div>
            </header>

            {/* Your content goes here */}
            <div className="relative z-10 p-8">
                <h1 className="text-4xl font-bold text-white">Slots</h1>
                <p className="text-white mt-4">
                    Spin to win! Coming soon...
                </p>
            </div>
        </div>
    )
}