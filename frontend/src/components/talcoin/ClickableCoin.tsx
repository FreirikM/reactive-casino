/**
 * ClickableCoin Component
 *
 * Klõpsatav TalCoin mündi komponent
 *
 * OLULINE: Blokeerib uued klikid kuni serveri vastus saabub!
 * See hoiab ära race condition'id (kui klikid liiga kiiresti).
 */

import { useState } from 'react'
import { TalcoinApiService } from '@/services/talcoin.service'

interface ClickableCoinProps {
    onStatsUpdate: () => void
}

export default function ClickableCoin({ onStatsUpdate }: ClickableCoinProps) {
    // isClicking näitab animatsiooni
    const [isClicking, setIsClicking] = useState(false)

    // isProcessing blokeerib uued klikid kuni server vastab
    const [isProcessing, setIsProcessing] = useState(false)

    const [message, setMessage] = useState<string | null>(null)

    const handleClick = async () => {
        /**
         * Kui päring on juba käimas, ÄRA luba uut klikki!
         *
         * Ilma selle kontrollita:
         * - Kasutaja klikib 5 korda kiiresti
         * - Kõik 5 päringut lähevad serverisse korraga
         * - Server töötleb need paralleelselt
         * - Tulemus: vale arvestus!
         *
         * Selle kontrollita:
         * - Kasutaja klikib 5 korda kiiresti
         * - Ainult esimene klikk töödeldakse
         * - Ülejäänud 4 ignoreeritakse
         * - Kui esimene päring valmis, saab uuesti klikata
         */
        if (isProcessing) {
            return  // Välju funktsioonist, ära tee midagi
        }

        // Märgi, et animatsioon käib
        setIsClicking(true)

        // OLULINE: Blokeeri uued klikid!
        setIsProcessing(true)

        try {
            // Saada päring serverisse
            const data = await TalcoinApiService.click()

            /**
             * Näita level up sõnumit, kui kasutaja jõudis uuele tasemele
             *
             * Backend tagastab leveledUp: true, kui:
             * - overall_clicks jõudis clicks_to_next_level väärtuseni
             * - talcoin_level tõusis +1
             */
            if (data.leveledUp) {
                setMessage(`🎉 Level Up! Tase ${data.coinLevel}!`)
                // Peida sõnum 2 sekundi pärast
                setTimeout(() => setMessage(null), 2000)
            }

            // Uuenda statistikat parent komponendis (TalCoin.tsx)
            onStatsUpdate()
        } catch (error) {
            console.error('Click error:', error)
            // Võid siin näidata veateadet kasutajale
        } finally {
            /**
             * finally plokk käivitatakse ALATI, olenemata sellest kas
             * try plokk õnnestus või kukkus läbi.
             *
             * Siin me:
             * 1. Lõpetame animatsiooni
             * 2. VABASTAME kliki blokeeringu - nüüd saab uuesti klikata!
             */
            setTimeout(() => setIsClicking(false), 100)
            setIsProcessing(false)  // OLULINE: Luba uued klikid!
        }
    }

    return (
        <div className="flex flex-col items-center justify-center gap-6 py-8">
            {/* Level up sõnum */}
            {message && (
                <div className="bg-[#FFEB00] text-black px-6 py-3 rounded-lg font-bold text-xl animate-bounce">
                    {message}
                </div>
            )}

            {/* Tume taust mündi ümber */}
            <div className="bg-black/70 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-2xl p-12 shadow-2xl">
                {/* Klõpsatav münt */}
                <button
                    onClick={handleClick}
                    disabled={isProcessing}  // Blokeeri nupp kui päring käimas!
                    className={`transform transition-all duration-100 hover:scale-110 active:scale-95 ${
                        isClicking ? 'scale-95' : ''
                    } ${
                        isProcessing ? 'opacity-70 cursor-wait' : 'cursor-pointer'
                    }`}
                >
                    <img
                        src="/images/TalCoin.png"
                        alt="TalCoin"
                        className="w-64 h-64 object-contain"
                    />
                </button>
            </div>

            {/* Juhend kasutajale */}
            <div className="text-white text-lg font-medium">
                {isProcessing ? 'Töötlen...' : 'Kliki münti, et teenida TalCoin\'e!'}
            </div>
        </div>
    )
}