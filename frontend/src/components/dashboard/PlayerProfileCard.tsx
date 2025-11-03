import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

export default function PlayerProfileCard() {
    const [user, setUser] = useState<any>(null)
    const navigate = useNavigate()

    useEffect(() => {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])

    // Stats koos leaderboard nupuga
    const stats = [
        { label: "Konto raha", value: `€${user?.balance ?? "250.00"}`, color: "text-green-400" },
        { label: "Võitude arv", value: user?.wins ?? 42, color: "text-yellow-300" },
        { label: "Võidetud kokku", value: `€${user?.totalWon ?? "12,800"}`, color: "text-green-400" },
        { label: "Suurim võit", value: `€${user?.biggestWin ?? "4,200"}`, color: "text-yellow-400" },
        { label: "Enimmängitud mäng", value: user?.mostPlayedGame ?? "Blackjack", color: "text-yellow-300" },
        { label: "Leaderboard", value: "Vaata", color: "text-blue-400", onClick: () => navigate('/leaderboard') }
    ]

    return (
        <div className="bg-black/50 backdrop-blur-lg border-2 border-[#FFEB00]/40 rounded-2xl p-6 md:p-8 mb-8 flex flex-col gap-6 shadow-2xl hover:border-[#FFEB00]/60 transition-all duration-500">
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 border-[#FFEB00]/30 rounded-tl-2xl"></div>
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-2 border-r-2 border-[#FFEB00]/30 rounded-br-2xl"></div>

            {/* Top Row: Avatar + Basic Info */}
            <div className="flex items-center gap-5 relative z-10">
                <div className="relative">
                    {/* Avatar with glow effect */}
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FFEB00] to-[#FFD700] flex items-center justify-center text-black font-bold text-2xl shadow-lg">
                        {user?.username?.[0]?.toUpperCase() || "U"}
                    </div>
                    {/* Glow ring */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#FFEB00]/40 to-[#FFD700]/40 blur-lg -z-10"></div>
                </div>
                <div>
                    <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] to-[#FFD700]">
                        {user?.username || "Mängija"}
                    </h3>
                    <p className="text-sm md:text-base text-gray-300 flex items-center gap-2 mt-1">
                        <span>Liitunud tudengite kasiino maailmaga</span>
                        <span className="text-lg">🎓</span>
                    </p>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-[#FFEB00]/30 to-transparent"></div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 relative z-10">
                {stats.map((stat, idx) => (
                    <div
                        key={idx}
                        onClick={stat.onClick}
                        className="group relative p-4 bg-black/60 backdrop-blur-sm rounded-xl border-2 border-[#FFEB00]/20
                                   cursor-pointer transform transition-all duration-300 overflow-hidden
                                   hover:scale-105 hover:bg-black/80 hover:border-[#FFEB00]/60 hover:shadow-xl hover:shadow-[#FFEB00]/20"
                    >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-[#FFEB00]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        
                        <div className="relative z-10">
                            <p className="text-xs md:text-sm text-gray-400 group-hover:text-gray-300 mb-1 font-medium tracking-wide transition-colors duration-300">{stat.label}</p>
                            <p className={`text-xl md:text-2xl font-bold ${stat.color} transition-all duration-300 drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(255,235,0,0.5)]`}>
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
