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
        <div className="bg-transparent border border-yellow-400/30 rounded-2xl p-6 mb-8 flex flex-col gap-5 shadow-xl">

            {/* Top Row: Avatar + Basic Info */}
            <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold text-xl">
                    {user?.username?.[0]?.toUpperCase() || "U"}
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-yellow-400">
                        {user?.username || "Mängija"}
                    </h3>
                    <p className="text-sm text-gray-200">
                        Liitunud tudengite kasiino maailmaga 🎓
                    </p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-gray-200">
                {stats.map((stat, idx) => (
                    <div
                        key={idx}
                        onClick={stat.onClick}
                        className="p-3 bg-black/30 rounded-lg border border-yellow-500/20
                                   cursor-pointer transform transition-all duration-300
                                   hover:scale-105 hover:shadow-lg hover:border-yellow-400/70"
                    >
                        <p className="text-sm text-gray-300">{stat.label}</p>
                        <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
