/**
 * Edetabeli Komponent
 * 
 * Kuvab mängijate edetabeli kahes formaadis:
 * - Töölaud: Täielik tabel kõigi statistikatega
 * - Mobiil: Kaardipõhine vaade valitud statistikaga
 */

import { LeaderboardEntry } from "@/services/leaderboard.service"
import { FaCoins, FaMedal, FaGamepad } from "react-icons/fa"
import Pagination from "./Pagination"

interface LeaderboardTableProps {
    players: LeaderboardEntry[]
    loading: boolean
    sortBy: "talcoins" | "biggestWin" | "totalGamesPlayed"
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
}

export default function LeaderboardTable({ 
    players, 
    loading, 
    sortBy,
    currentPage,
    totalPages,
    onPageChange
}: LeaderboardTableProps) {
    // Hangi valitud statistika väärtus ja sildid mobiilivaate jaoks
    const getSelectedStat = (player: LeaderboardEntry) => {
        switch (sortBy) {
            case "talcoins":
                return { value: player.talcoins, label: "TalCoins", icon: <FaCoins />, color: "text-yellow-300" }
            case "biggestWin":
                return { value: player.biggestWin, label: "Suurim Võit", icon: <FaMedal />, color: "text-green-400" }
            case "totalGamesPlayed":
                return { value: player.totalGamesPlayed, label: "Mängitud Mänge", icon: <FaGamepad />, color: "text-blue-300" }
        }
    }

    return (
        <>
            {/* Töölaua tabelivaade (peidetud mobiilis) */}
            <div className="hidden md:block overflow-hidden rounded-xl border border-yellow-500/30 bg-gray-900/80 backdrop-blur-md shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left">
                        <thead className="bg-black/40 text-yellow-200 uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th className="p-4 w-16 text-center">#</th>
                                <th className="p-4">Mängija</th>
                                <th className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <FaCoins /> TalCoins
                                    </div>
                                </th>
                                <th className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <FaMedal /> Suurim Võit
                                    </div>
                                </th>
                                <th className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <FaGamepad /> Mänge
                                    </div>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-yellow-500/10">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-yellow-300/50 animate-pulse">
                                        Andmete laadimine...
                                    </td>
                                </tr>
                            ) : players.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-yellow-300/50">
                                        Mängijaid ei leitud
                                    </td>
                                </tr>
                            ) : (
                                players.map((player, index) => {
                                    // Arvuta õige koht arvestades lehekülge (nt leheküljel 2 on indeks 0 = koht 11)
                                    const globalRank = (currentPage - 1) * 10 + index + 1
                                    
                                    // Top 3 eriline kujundus (ainult esimesel leheküljel)
                                    let rankClass = "text-white font-mono"
                                    let rowClass = "hover:bg-yellow-500/5 transition-colors"
                                    
                                    if (globalRank === 1) {
                                        rankClass = "text-yellow-400 text-xl font-bold"
                                        rowClass += " bg-yellow-500/10"
                                    } else if (globalRank === 2) {
                                        rankClass = "text-gray-300 text-lg font-bold"
                                    } else if (globalRank === 3) {
                                        rankClass = "text-amber-600 text-lg font-bold"
                                    }

                                    return (
                                        <tr key={player.id} className={rowClass}>
                                            <td className={`p-4 text-center ${rankClass}`}>
                                                {globalRank}
                                            </td>
                                            <td className="p-4 font-medium text-white">
                                                {player.username}
                                            </td>
                                            <td className="p-4 text-right font-mono text-yellow-300">
                                                {player.talcoins.toLocaleString()}
                                            </td>
                                            <td className="p-4 text-right font-mono text-green-400">
                                                {player.biggestWin.toLocaleString()}
                                            </td>
                                            <td className="p-4 text-right font-mono text-blue-300">
                                                {player.totalGamesPlayed.toLocaleString()}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobiili kaardivaade (nähtav ainult mobiilis) */}
            <div className="md:hidden space-y-3">
                {loading ? (
                    <div className="p-8 text-center text-yellow-300/50 animate-pulse bg-gray-900/80 backdrop-blur-md rounded-xl border border-yellow-500/30">
                        Andmete laadimine...
                    </div>
                ) : players.length === 0 ? (
                    <div className="p-8 text-center text-yellow-300/50 bg-gray-900/80 backdrop-blur-md rounded-xl border border-yellow-500/30">
                        Mängijaid ei leitud
                    </div>
                ) : (
                    players.map((player, index) => {
                        const stat = getSelectedStat(player)
                        
                        // Arvuta õige koht arvestades lehekülge
                        const globalRank = (currentPage - 1) * 10 + index + 1
                        
                        // Top 3 eriline kujundus (ainult esimesel leheküljel)
                        let rankClass = "text-white"
                        let cardClass = "bg-gray-900/80 backdrop-blur-md border border-yellow-500/30 rounded-xl p-4 shadow-lg transition-all"
                        
                        if (globalRank === 1) {
                            rankClass = "text-yellow-400 text-xl font-bold"
                            cardClass += " border-yellow-400/50 bg-yellow-500/5"
                        } else if (globalRank === 2) {
                            rankClass = "text-gray-300 text-lg font-bold"
                            cardClass += " border-gray-300/50"
                        } else if (globalRank === 3) {
                            rankClass = "text-amber-600 text-lg font-bold"
                            cardClass += " border-amber-600/50"
                        }

                        return (
                            <div key={player.id} className={cardClass}>
                                <div className="flex items-center justify-between">
                                    {/* Koht ja kasutajanimi */}
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className={`text-2xl font-bold ${rankClass} min-w-[40px] text-center`}>
                                            {globalRank}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-semibold text-white text-lg">
                                                {player.username}
                                            </div>
                                            <div className="text-xs text-yellow-300/60 flex items-center gap-1 mt-1">
                                                {stat.icon} {stat.label}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Valitud statistika väärtus */}
                                    <div className={`text-right ${stat.color}`}>
                                        <div className="text-2xl font-bold font-mono">
                                            {stat.value.toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            {/* Lehekülgede vahetamine */}
            <Pagination 
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
            />
        </>
    )
}
