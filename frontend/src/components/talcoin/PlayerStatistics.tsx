/**
 * PlayerStatistics Component
 * 
 * Kuvab mängija TalCoin statistikat
 * Andmed loetakse UserDataService'st (cache)
 */

import { useState, useEffect } from 'react'
import { UserDataService } from '@/services/userData.service'

interface TalcoinStats {
    coinLevel: number
    clicksToNextLevel: number
    totalClicks: number
    talCoinAmount: number
}

interface PlayerStatisticsProps {
    refreshTrigger?: number
}

export default function PlayerStatistics({ refreshTrigger }: PlayerStatisticsProps) {
    const [playerStats, setPlayerStats] = useState<TalcoinStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const userData = UserDataService.getCurrentData()
        
        if (userData) {
            setPlayerStats({
                coinLevel: userData.talcoin.level,
                clicksToNextLevel: userData.talcoin.clicksToNextLevel,
                totalClicks: userData.talcoin.totalClicks,
                talCoinAmount: userData.talcoin.amount
            })
            setLoading(false)
        } else {
            setLoading(true)
        }
    }, [refreshTrigger])

    if (loading) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-white text-center">Laadimine...</div>
            </div>
        )
    }

    if (!playerStats) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-red-400 text-center">Andmeid ei leitud</div>
            </div>
        )
    }

    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-4 sm:mb-6">Mängija statistika</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {/* Coin Level */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">Coin Level</div>
                    <div className="text-2xl sm:text-3xl font-bold text-[#FFEB00]">{playerStats.coinLevel}</div>
                </div>

                {/* Klikke järgmiseni */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1 truncate">Klikke järgmiseni</div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">{playerStats.clicksToNextLevel}</div>
                </div>

                {/* Kokku klikke */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">Kokku klikke</div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">{playerStats.totalClicks}</div>
                </div>

                {/* TalCoin kogus */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">TalCoin kogus</div>
                    <div className="text-2xl sm:text-3xl font-bold text-[#FFEB00]">{playerStats.talCoinAmount}</div>
                </div>
            </div>
        </div>
    )
}