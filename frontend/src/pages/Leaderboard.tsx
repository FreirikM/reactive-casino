/**
 * Edetabeli Leht
 * 
 * Kuvab mängijate edetabeli koos otsingu ja sorteerimisega
 * Kaitstud leht - nõuab autentimist
 */

import { useEffect, useState } from "react"
import PageHeader from "@/components/common/PageHeader"
import BottomTicker from "@/components/common/BottomTicker"
import LeaderboardHeader from "@/components/leaderboard/LeaderboardHeader"
import LeaderboardTable from "@/components/leaderboard/LeaderboardTable"
import ProtectedRoute from "@/utils/ProtectedRoute"
import { LeaderboardService, LeaderboardEntry } from "@/services/leaderboard.service"

const PLAYERS_PER_PAGE = 10

export default function Leaderboard() {
    const [players, setPlayers] = useState<LeaderboardEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [sortBy, setSortBy] = useState<"talcoins" | "biggestWin" | "totalGamesPlayed">("talcoins")
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)

    // Hangi edetabeli andmed
    const fetchLeaderboard = async (forceRefresh = false) => {
        setLoading(true)
        try {
            const data = await LeaderboardService.getLeaderboard(forceRefresh)
            setPlayers(data)
        } catch (error) {
            console.error("Failed to fetch leaderboard", error)
        } finally {
            setLoading(false)
        }
    }

    // Lae andmed lehele laadimisel
    useEffect(() => {
        fetchLeaderboard()
    }, [])

    // Filtreeri mängijad otsingu alusel
    const filteredPlayers = players.filter((p) =>
        p.username.toLowerCase().includes(search.toLowerCase())
    )

    // Sorteeri mängijad valitud kriteeriumi alusel
    const sortedPlayers = [...filteredPlayers].sort((a, b) => {
        if (sortBy === "talcoins") return b.talcoins - a.talcoins
        if (sortBy === "biggestWin") return b.biggestWin - a.biggestWin
        return b.totalGamesPlayed - a.totalGamesPlayed
    })

    // Arvuta lehekülgede arv
    const totalPages = Math.ceil(sortedPlayers.length / PLAYERS_PER_PAGE)

    // Hangi praeguse lehekülje mängijad
    const startIndex = (currentPage - 1) * PLAYERS_PER_PAGE
    const endIndex = startIndex + PLAYERS_PER_PAGE
    const paginatedPlayers = sortedPlayers.slice(startIndex, endIndex)

    // Lähtesta lehekülg kui filter muutub
    useEffect(() => {
        setCurrentPage(1)
    }, [sortBy, search])

    return (
        <ProtectedRoute>
            <div className="relative flex min-h-screen flex-col text-yellow-400">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/LeaderBoard.jpg')] bg-cover bg-center bg-no-repeat" />
                
                {/* Tumendav kiht */}
                <div className="absolute inset-0 z-0 bg-black/70" />

                <PageHeader />

                {/* Põhisisu */}
                <div className="container relative z-10 mx-auto max-w-[1200px] flex-1 px-4 py-10 pt-28 sm:px-6">
                    <LeaderboardHeader
                        search={search}
                        onSearchChange={setSearch}
                        sortBy={sortBy}
                        onSortChange={setSortBy}
                        onRefresh={() => fetchLeaderboard(true)}
                        loading={loading}
                    />

                    <LeaderboardTable 
                        players={paginatedPlayers} 
                        loading={loading}
                        sortBy={sortBy}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </div>

                <BottomTicker />
            </div>
        </ProtectedRoute>
    )
}
