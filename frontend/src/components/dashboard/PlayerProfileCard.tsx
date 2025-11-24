import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { UserDataService } from "@/services/userData.service"

export default function PlayerProfileCard() {
    const [user, setUser] = useState<any>(null)
    const [talcoinAmount, setTalcoinAmount] = useState<number>(0)
    const [gameStats, setGameStats] = useState<any>(null)
    const navigate = useNavigate()

    // UNIFIED DATA: Laadi kasutaja andmed cache'ist ja seadista automaatne uuendamine
    useEffect(() => {
        // 1. Laadi esialgsed andmed cache'ist kohe
        const userData = UserDataService.getCurrentData()
        if (userData) {
            setUser(userData.profile)
            setTalcoinAmount(userData.talcoin.amount)
            setGameStats(userData.gameStats)
        }

        // 2. Küsi värsked andmed serverist (et statistika oleks kindlasti õige)
        // Kontrolli enne, et token oleks olemas
        const token = localStorage.getItem('access_token')
        if (token) {
            UserDataService.refresh().catch(console.error)
        }
        
        // 3. Kuula uuendusi (nt kui mängija mängib teises tabis või polling uuendab)
        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent
            const data = customEvent.detail
            setUser(data.profile)
            setTalcoinAmount(data.talcoin.amount)
            setGameStats(data.gameStats)
        }
        window.addEventListener('user-data-update', handleDataUpdate)

        // 4. Uuenda kohe kui aken muutub aktiivseks
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                const token = localStorage.getItem('access_token')
                if (token) {
                    UserDataService.refresh().catch(console.error)
                }
            }
        }
        document.addEventListener('visibilitychange', handleVisibilityChange)
        
        return () => {
            window.removeEventListener('user-data-update', handleDataUpdate)
            document.removeEventListener('visibilitychange', handleVisibilityChange)
        }
    }, [])

    // Arvuta statistika
    const getCalculatedStats = () => {
        if (!gameStats) return { totalWins: 0, totalWon: 0, biggestWin: 0, mostPlayedGame: '-' }

        const blackjack = gameStats.blackjack || { totalWins: 0, totalCoinsWon: 0, biggestWin: 0, totalGames: 0 }
        const slots = gameStats.slots || { totalWins: 0, totalCoinsWon: 0, biggestWin: 0, totalGames: 0 }
        const roulette = gameStats.roulette || { totalWins: 0, totalCoinsWon: 0, biggestWin: 0, totalGames: 0 }

        const totalWins = (blackjack.totalWins || 0) + (slots.totalWins || 0) + (roulette.totalWins || 0)
        const totalWon = (blackjack.totalCoinsWon || 0) + (slots.totalCoinsWon || 0) + (roulette.totalCoinsWon || 0)
        const biggestWin = Math.max(blackjack.biggestWin || 0, slots.biggestWin || 0, roulette.biggestWin || 0)

        // Leia enim mängitud mäng
        const games = [
            { name: 'Blackjack', count: blackjack.totalGames || 0 },
            { name: 'Slots', count: slots.totalGames || 0 },
            { name: 'Rulett', count: roulette.totalGames || 0 }
        ]
        const mostPlayedGame = games.reduce((prev, current) => (prev.count > current.count) ? prev : current).name

        return { totalWins, totalWon, biggestWin, mostPlayedGame }
    }

    const calculatedStats = getCalculatedStats()

    // Stats koos leaderboard nupuga
    const stats = [
        { label: "Konto raha", value: `${talcoinAmount.toLocaleString()} 🪙`, color: "text-green-400" },
        { label: "Võitude arv", value: calculatedStats.totalWins, color: "text-yellow-300" },
        { label: "Võidetud kokku", value: `${calculatedStats.totalWon.toLocaleString()} 🪙`, color: "text-green-400" },
        { label: "Suurim võit", value: `${calculatedStats.biggestWin.toLocaleString()} 🪙`, color: "text-yellow-400" },
        { label: "Enimmängitud mäng", value: calculatedStats.mostPlayedGame, color: "text-yellow-300" },
        { label: "Leaderboard", value: "Vaata", color: "text-blue-400", onClick: () => navigate('/leaderboard') }
    ]

    return (
        <div className="relative bg-black/50 backdrop-blur-lg border-2 border-[#FFEB00]/40 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 flex flex-col gap-4 sm:gap-6 shadow-2xl hover:border-[#FFEB00]/60 transition-all duration-500">
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-t-2 border-l-2 border-[#FFEB00]/30 rounded-tl-xl sm:rounded-tl-2xl"></div>
            <div className="absolute bottom-0 right-0 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-b-2 border-r-2 border-[#FFEB00]/30 rounded-br-xl sm:rounded-br-2xl"></div>

            {/* Top Row: Avatar + Basic Info */}
            <div className="flex items-center gap-3 sm:gap-4 md:gap-5 relative z-10">
                <div className="relative flex-shrink-0">
                    {/* Avatar with glow effect */}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#FFEB00] to-[#FFD700] flex items-center justify-center text-black font-bold text-xl sm:text-2xl shadow-lg">
                        {user?.username?.[0]?.toUpperCase() || "U"}
                    </div>
                    {/* Glow ring */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#FFEB00]/40 to-[#FFD700]/40 blur-lg -z-10"></div>
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] to-[#FFD700] truncate">
                        {user?.username || "Mängija"}
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-gray-300 flex items-center gap-1 sm:gap-2 mt-1">
                        <span className="hidden sm:inline">Liitunud tudengite kasiino maailmaga</span>
                        <span className="sm:hidden">Tudengite kasiino</span>
                        <span className="text-base sm:text-lg">🎓</span>
                    </p>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-[#FFEB00]/30 to-transparent"></div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 relative z-10">
                {stats.map((stat, idx) => (
                    <div
                        key={idx}
                        onClick={stat.onClick}
                        className="group relative p-3 sm:p-4 bg-black/60 backdrop-blur-sm rounded-lg sm:rounded-xl border-2 border-[#FFEB00]/20
                                   cursor-pointer transform transition-all duration-300 overflow-hidden
                                   hover:scale-105 hover:bg-black/80 hover:border-[#FFEB00]/60 hover:shadow-xl hover:shadow-[#FFEB00]/20"
                    >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-[#FFEB00]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        
                        <div className="relative z-10">
                            <p className="text-xs sm:text-sm text-gray-400 group-hover:text-gray-300 mb-1 font-medium tracking-wide transition-colors duration-300">{stat.label}</p>
                            <p className={`text-lg sm:text-xl md:text-2xl font-bold ${stat.color} transition-all duration-300 drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(255,235,0,0.5)] truncate`}>
                                {stat.value}
                            </p>
                        </div>
                        
                        {/* Bottom accent line */}
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#FFEB00]/0 via-[#FFEB00]/60 to-[#FFEB00]/0 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
                    </div>
                ))}
            </div>
        </div>
    )
}
