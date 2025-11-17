/**
 * Blackjack Statistika Komponent
 * 
 * Näitab kasutaja blackjack mängu statistikat.
 */

import { useState, useEffect } from 'react'
import { BlackjackApiService, BlackjackStats } from '@/services/blackjack.service'

interface BlackjackStatisticsProps {
    refreshTrigger?: number
}

export default function BlackjackStatistics({ refreshTrigger }: BlackjackStatisticsProps) {
    const [stats, setStats] = useState<BlackjackStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [isInitialLoad, setIsInitialLoad] = useState(true)

    useEffect(() => {
        loadStats()
    }, [refreshTrigger])

    const loadStats = async () => {
        try {
            if (isInitialLoad) {
                setLoading(true)
            }
            const data = await BlackjackApiService.getStats()
            setStats(data)
        } catch (error) {
            console.error('Failed to load blackjack statistics:', error)
        } finally {
            setLoading(false)
            setIsInitialLoad(false)
        }
    }

    if (loading && isInitialLoad) {
        return (
            <div className="bg-black/10 backdrop-blur-sm border border-white/20 rounded-3xl shadow-2xl p-6 h-full">
                <h3 className="text-2xl font-bold text-yellow-400 mb-6 text-center">
                    📊 Statistika
                </h3>
                <div className="flex items-center justify-center py-12">
                    <div className="relative w-12 h-12">
                        <div className="absolute inset-0 border-3 border-yellow-400/20 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="relative bg-black/10 backdrop-blur-sm border border-white/20 rounded-3xl shadow-2xl p-6 h-full hover:border-yellow-400/40 transition-all">
            {/* Decorative corners */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-yellow-400/40 rounded-tl-lg"></div>
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-yellow-400/40 rounded-tr-lg"></div>
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-yellow-400/40 rounded-bl-lg"></div>
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-yellow-400/40 rounded-br-lg"></div>

            <h3 className="text-2xl font-bold text-yellow-400 mb-6 text-center">
                📊 Statistika
            </h3>

            <div className="space-y-4">
                {/* Total Games Played */}
                <div className="bg-gradient-to-r from-blue-500/30 to-blue-500/10 border border-blue-400/30 rounded-xl p-4 transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">🎮</span>
                            <span className="text-sm text-gray-300">Mängitud</span>
                        </div>
                        <span className="text-2xl font-bold text-blue-400 transition-all duration-500">
                            {stats?.totalGamesPlayed || 0}
                        </span>
                    </div>
                </div>

                {/* Total Wins */}
                <div className="bg-gradient-to-r from-green-500/30 to-green-500/10 border border-green-400/30 rounded-xl p-4 transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">🏆</span>
                            <span className="text-sm text-gray-300">Võite</span>
                        </div>
                        <span className="text-2xl font-bold text-green-400 transition-all duration-500">
                            {stats?.totalWins || 0}
                        </span>
                    </div>
                </div>

                {/* Biggest Win */}
                <div className="bg-gradient-to-r from-yellow-500/30 to-yellow-500/10 border border-yellow-400/30 rounded-xl p-4 transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">💎</span>
                            <span className="text-sm text-gray-300">Suurim võit</span>
                        </div>
                        <span className="text-2xl font-bold text-yellow-400 transition-all duration-500">
                            {stats?.biggestWin || 0}
                        </span>
                    </div>
                </div>

                {/* Total Coins Won */}
                <div className="bg-gradient-to-r from-purple-500/30 to-purple-500/10 border border-purple-400/30 rounded-xl p-4 transition-all duration-300">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">💰</span>
                            <span className="text-sm text-gray-300">Võidetud</span>
                        </div>
                        <span className="text-2xl font-bold text-purple-400 transition-all duration-500">
                            {stats?.totalCoinsWon || 0}
                        </span>
                    </div>
                </div>

                {/* Win Rate */}
                {stats && stats.totalGamesPlayed > 0 && (
                    <div className="bg-gradient-to-r from-orange-500/30 to-orange-500/10 border border-orange-400/30 rounded-xl p-4 transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">📈</span>
                                <span className="text-sm text-gray-300">Võidu %</span>
                            </div>
                            <span className="text-2xl font-bold text-orange-400 transition-all duration-500">
                                {((stats.totalWins / stats.totalGamesPlayed) * 100).toFixed(1)}%
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

