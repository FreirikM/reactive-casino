import { FaTrophy } from "react-icons/fa"
import { FaSync } from "react-icons/fa"

interface LeaderboardHeaderProps {
    search: string
    onSearchChange: (value: string) => void
    sortBy: "talcoins" | "biggestWin" | "totalGamesPlayed"
    onSortChange: (value: "talcoins" | "biggestWin" | "totalGamesPlayed") => void
    onRefresh: () => void
    loading: boolean
}

export default function LeaderboardHeader({
    search,
    onSearchChange,
    sortBy,
    onSortChange,
    onRefresh,
    loading
}: LeaderboardHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
            <div className="flex items-center gap-3">
                <FaTrophy className="text-4xl text-yellow-500" />
                <h2 className="text-3xl md:text-4xl font-bold text-white tracking-wide">Edetabel</h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <div className="relative w-full max-w-xs">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="🔍 Otsi mängijat..."
                        className="bg-gray-900/70 border border-yellow-500/40 text-yellow-300 pl-4 pr-10 py-2 rounded-lg w-full focus:outline-none focus:border-yellow-400 transition-colors"
                    />
                </div>
                
                <div className="flex gap-2">
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as any)}
                        className="bg-gray-900 text-yellow-300 border border-yellow-500/50 px-4 py-2 rounded-lg focus:outline-none cursor-pointer"
                    >
                        <option value="talcoins">TalCoins</option>
                        <option value="biggestWin">Suurim Võit</option>
                        <option value="totalGamesPlayed">Mängitud Mänge</option>
                    </select>

                    <button 
                        onClick={onRefresh}
                        className="bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300 border border-yellow-500/50 p-2 rounded-lg transition-all active:scale-95"
                        title="Värskenda andmeid"
                    >
                        <FaSync className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>
        </div>
    )
}

