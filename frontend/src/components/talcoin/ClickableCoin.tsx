/**
 * ClickableCoin Component
 *
 * Klõpsatav TalCoin mündi komponent
 */

import { useState } from 'react'
import { TalcoinApiService } from '@/services/talcoin.service'

interface ClickableCoinProps {
    onStatsUpdate: () => void
}

export default function ClickableCoin({ onStatsUpdate }: ClickableCoinProps) {
    const [isClicking, setIsClicking] = useState(false)
    const [message, setMessage] = useState<string | null>(null)

    const handleClick = async () => {
        setIsClicking(true)

        try {
            const data = await TalcoinApiService.click()

            // Show level up message if leveled up
            if (data.leveledUp) {
                setMessage(`🎉 Level Up! Tase ${data.coinLevel}!`)
                setTimeout(() => setMessage(null), 2000)
            }

            // Refresh stats in parent component
            onStatsUpdate()
        } catch (error) {
            console.error('Click error:', error)
        } finally {
            setTimeout(() => setIsClicking(false), 100)
        }
    }

    return (
        <div className="flex flex-col items-center justify-center gap-6 py-8">
            {/* Level up message */}
            {message && (
                <div className="bg-[#FFEB00] text-black px-6 py-3 rounded-lg font-bold text-xl animate-bounce">
                    {message}
                </div>
            )}

            {/* Dark background container for the coin */}
            <div className="bg-black/70 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-2xl p-12 shadow-2xl">
                {/* Clickable Coin Image */}
                <button
                    onClick={handleClick}
                    className={`transform transition-all duration-100 hover:scale-110 active:scale-95 cursor-pointer ${
                        isClicking ? 'scale-95' : ''
                    }`}
                >
                    <img
                        src="/images/TalCoin.png"
                        alt="TalCoin"
                        className="w-64 h-64 object-contain"
                    />
                </button>
            </div>

            <div className="text-white text-lg font-medium">
                Kliki münti, et teenida TalCoin'e!
            </div>
        </div>
    )
}