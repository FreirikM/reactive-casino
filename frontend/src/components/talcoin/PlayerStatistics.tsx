/**
 * PlayerStatistics Component
 *
 * Kuvab mängija TalCoin statistikat.
 *
 * Kuidas see töötab?
 * 1. Esimene laadimine: Laeb andmed API'st
 * 2. Järgmised uuendused: Kasutab cache'i (kiire!)
 * 3. Kui cache tühi: Laeb uuesti API'st
 *
 * refreshTrigger prop muutub iga kord, kui kasutaja klikib münti.
 * See käivitab useEffect'i, mis uuendab statistikat cache'ist.
 */

import { useState, useEffect } from 'react'
import { getCachedStats } from '@/services/talcoin.service'
import { TalcoinStats } from '@/types/talcoin.types'

interface PlayerStatisticsProps {
    refreshTrigger?: number  // Seda numbrit muudetakse iga klikiga
}

export default function PlayerStatistics({ refreshTrigger }: PlayerStatisticsProps) {
    const [playerStats, setPlayerStats] = useState<TalcoinStats | null>(null)
    const [loading, setLoading] = useState(true)

    /**
     * useEffect käivitub:
     * 1. Komponendi esimesel rendermisel
     * 2. Iga kord kui refreshTrigger muutub (= kasutaja klikib münti)
     */
    useEffect(() => {
        /**
         * Lae statistika cache'ist
         *
         * Cache uuendatakse automaatselt TalcoinApiService.click() poolt,
         * seega me lihtsalt loeme värskeid andmeid cache'ist.
         * Pole vaja teha API päringut!
         */
        const stats = getCachedStats()

        if (stats) {
            // Cache'is on andmed - kasuta neid KOHE!
            setPlayerStats(stats)
            setLoading(false)
        } else {
            // Cache on tühi - see juhtub ainult esimesel korral
            // TalCoin.tsx komponent laeb andmed API'st
            setLoading(true)
        }
    }, [refreshTrigger])  // Käivita uuesti, kui refreshTrigger muutub

    /**
     * Laadimise seis
     * Näidatakse ainult esimesel korral, kui cache veel tühi
     */
    if (loading) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-white text-center">Laadimine...</div>
            </div>
        )
    }

    /**
     * Vea seis
     * Kui statistika on null (ei peaks juhtuma, sest TalCoin.tsx laeb andmed)
     */
    if (!playerStats) {
        return (
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-6 w-full">
                <div className="text-red-400 text-center">Andmeid ei leitud</div>
            </div>
        )
    }

    /**
     * Peamine sisu
     * Kuvab kõik statistika andmed ilusas grid'is
     */
    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-4 sm:mb-6">Mängija statistika</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {/* Coin Level - praegune tase */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">Coin Level</div>
                    <div className="text-2xl sm:text-3xl font-bold text-[#FFEB00]">{playerStats.coinLevel}</div>
                </div>

                {/* Klikke järgmise tasemeni */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1 truncate">Klikke järgmiseni</div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">{playerStats.clicksToNextLevel}</div>
                </div>

                {/* Kokku klikke - kogu aja jooksul */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">Kokku klikke</div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">{playerStats.totalClicks}</div>
                </div>

                {/* TalCoin kogus - peamine valuuta */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4">
                    <div className="text-xs sm:text-sm text-white/70 mb-1">TalCoin kogus</div>
                    <div className="text-2xl sm:text-3xl font-bold text-[#FFEB00]">{playerStats.talCoinAmount}</div>
                </div>
            </div>
        </div>
    )
}