/**
 * PlayerStatistics Component
 *
 * Kuvab mängija TalCoin statistikat
 */

import { useState, useEffect } from 'react'
import { TalcoinApiService } from '@/services/talcoin.service'
import { TalcoinStats } from '@/types/talcoin.types'

interface PlayerStatisticsProps {
    refreshTrigger?: number
}

export default function PlayerStatistics({ refreshTrigger }: PlayerStatisticsProps) {
    const [playerStats, setPlayerStats] = useState<TalcoinStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true)
                const data = await TalcoinApiService.getStats()
                setPlayerStats(data)
                setError(null)
            } catch (err) {
                console.error('Error fetching stats:', err)
                setError('Viga andmete laadimisel')
            } finally {
                setLoading(false)
            }
        }

        fetchStats()
    }, [refreshTrigger])

    if (loading) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-white text-center">Laadimine...</div>
            </div>
        )
    }

    if (error || !playerStats) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-red-400 text-center">{error || 'Andmeid ei leitud'}</div>
            </div>
        )
    }

    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
            <h3 className="text-xl font-bold text-[#FFEB00] mb-6">Mängija statistika</h3>

            <div className="grid grid-cols-4 gap-4">
                {/* Coin Level */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="text-sm text-white/70 mb-1">Coin Level</div>
                    <div className="text-3xl font-bold text-[#FFEB00]">{playerStats.coinLevel}</div>
                </div>

                {/* Klikke järgmise tasemeni */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="text-sm text-white/70 mb-1">Klikke järgmise tasemeni</div>
                    <div className="text-3xl font-bold text-white">{playerStats.clicksToNextLevel}</div>
                </div>

                {/* Kokku klikke */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="text-sm text-white/70 mb-1">Kokku klikke</div>
                    <div className="text-3xl font-bold text-white">{playerStats.totalClicks}</div>
                </div>

                {/* TalCoin kogus */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="text-sm text-white/70 mb-1">TalCoin kogus</div>
                    <div className="text-3xl font-bold text-[#FFEB00]">{playerStats.talCoinAmount}</div>
                </div>
            </div>
        </div>
    )
}