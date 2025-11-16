/**
 * ClickableCoin Component
 *
 * Klõpsatav TalCoin mündi komponent
 *
 * OLULINE: Blokeerib uued klikid kuni serveri vastus saabub!
 * See hoiab ära race condition'id (kui klikid liiga kiiresti).
 */

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { TalcoinApiService } from '@/services/talcoin.service'

interface ClickableCoinProps {
    onStatsUpdate: () => void
}

export interface ClickableCoinRef {
    triggerClick: () => void
}

const ClickableCoin = forwardRef<ClickableCoinRef, ClickableCoinProps>(({ onStatsUpdate }, ref) => {
    // isClicking näitab animatsiooni
    const [isClicking, setIsClicking] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    
    // JÄRJEKORRA SÜSTEEM: Hoiab järjekorras olevate klikkide arvu
    const [pendingClicks, setPendingClicks] = useState(0)
    const isProcessingRef = useRef(false)

    const handleClick = () => {
        /**
         * PARANDATUD KLIKKIMISSÜSTEEM:
         * 1. Lubab kiired klikid (ei blokeeri nuppu)
         * 2. Paneb klikid järjekorda
         * 3. Töötleb järjekorda ükshaaval
         * 4. Tagab 1 klikk = 1 coin
         */
        
        // Näita animatsiooni
        setIsClicking(true)
        setTimeout(() => setIsClicking(false), 100)

        // Lisa klikk järjekorda
        setPendingClicks(prev => prev + 1)
    }

    // Expose triggerClick method to parent component via ref
    useImperativeHandle(ref, () => ({
        triggerClick: handleClick
    }))

    // useEffect jälgib pendingClicks muutusi ja töötleb järjekorda
    useEffect(() => {
        const processQueue = async () => {
            // Kui juba töötleme või järjekord tühi, välju
            if (isProcessingRef.current || pendingClicks === 0) {
                return
            }

            isProcessingRef.current = true

            try {
                // Töötleme ühe klikki korraga
                const data = await TalcoinApiService.click()

                // Vähenda järjekorda
                setPendingClicks(prev => Math.max(0, prev - 1))

                /**
                 * Näita level up sõnumit, kui kasutaja jõudis uuele tasemele
                 */
                if (data.leveledUp) {
                    setMessage(`🎉 Level Up! Tase ${data.coinLevel}!`)
                    setTimeout(() => setMessage(null), 2000)
                }

                // Uuenda statistikat parent komponendis (TalCoin.tsx)
                onStatsUpdate()
            } catch (error) {
                console.error('Click error:', error)
                // Vähenda järjekorda isegi vea korral
                setPendingClicks(prev => Math.max(0, prev - 1))
            } finally {
                isProcessingRef.current = false
            }
        }

        processQueue()
    }, [pendingClicks, onStatsUpdate])

    return (
        <div className="relative w-full flex flex-col items-center justify-center py-8">
            {/* Level up message */}
            {message && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#FFEB00] to-[#FFD700] text-black px-6 py-3 rounded-full font-bold text-lg md:text-xl animate-bounce shadow-2xl z-50 border-2 border-[#FFD700]">
                    {message}
                </div>
            )}

            {/* Hero Coin Container */}
            <div className="relative group">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-[#FFEB00]/30 rounded-full blur-3xl group-hover:bg-[#FFEB00]/50 transition-all duration-300 scale-90"></div>
                
                {/* Coin Box */}
                <div className="relative bg-gradient-to-br from-black/80 via-black/70 to-black/60 backdrop-blur-xl border-2 border-[#FFEB00]/40 rounded-3xl p-8 md:p-12 shadow-2xl hover:shadow-[0_0_40px_rgba(255,235,0,0.3)] transition-all duration-300">
                    {/* Decorative corners */}
                    <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#FFEB00]/60 rounded-tl-lg"></div>
                    <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#FFEB00]/60 rounded-tr-lg"></div>
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#FFEB00]/60 rounded-bl-lg"></div>
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#FFEB00]/60 rounded-br-lg"></div>
                    
                    {/* Clickable Coin */}
                    <button
                        onClick={handleClick}
                        className={`relative transform transition-all duration-150 hover:scale-110 active:scale-90 cursor-pointer focus:outline-none ${
                            isClicking ? 'scale-90' : ''
                        }`}
                    >
                        {/* Rotating ring */}
                        <div className="absolute inset-0 border-4 border-dashed border-[#FFEB00]/20 rounded-full animate-spin-slow"></div>
                        
                        <img
                            src="/images/TalCoin.png"
                            alt="TalCoin"
                            className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-80 md:h-80 object-contain drop-shadow-[0_0_30px_rgba(255,235,0,0.5)] hover:drop-shadow-[0_0_50px_rgba(255,235,0,0.8)] transition-all duration-300"
                        />
                    </button>
                </div>
            </div>

            {/* Instructions */}
            <div className="mt-6 text-center">
                {pendingClicks > 0 ? (
                    <p className="text-sm text-gray-400 bg-black/40 px-4 py-2 rounded-full border border-[#FFEB00]/20">
                        Töötlen {pendingClicks} klikki...
                    </p>
                ) : (
                    <p className="text-[#FFEB00] text-lg md:text-xl font-bold animate-pulse">
                        ⬇️ Kliki münti! ⬇️
                    </p>
                )}
            </div>
        </div>
    )
})

ClickableCoin.displayName = 'ClickableCoin'

export default ClickableCoin