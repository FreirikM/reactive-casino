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
        <div className="flex flex-col items-center justify-center gap-4 sm:gap-6 py-4 sm:py-6 md:py-8 w-full">
            {/* Level up sõnum */}
            {message && (
                <div className="bg-[#FFEB00] text-black px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-bold text-base sm:text-lg md:text-xl animate-bounce">
                    {message}
                </div>
            )}

            {/* Tume taust mündi ümber */}
            <div className="bg-black/70 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 shadow-2xl">
                {/* Klõpsatav münt */}
                <button
                    onClick={handleClick}
                    className={`transform transition-all duration-100 hover:scale-110 active:scale-95 cursor-pointer ${
                        isClicking ? 'scale-95' : ''
                    }`}
                >
                    <img
                        src="/images/TalCoin.png"
                        alt="TalCoin"
                        className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 object-contain"
                    />
                </button>
            </div>

            {/* Juhend kasutajale */}
            <div className="text-white text-sm sm:text-base md:text-lg font-medium text-center px-4">
                {pendingClicks > 0 ? (
                    <span className="text-[#FFEB00]">Töötlen {pendingClicks} klikki...</span>
                ) : (
                    'Kliki münti, et teenida TalCoin\'e!'
                )}
            </div>
        </div>
    )
})

ClickableCoin.displayName = 'ClickableCoin'

export default ClickableCoin