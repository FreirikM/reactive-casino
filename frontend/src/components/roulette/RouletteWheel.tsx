import { useState, useEffect } from "react";

/**
 * RULETI RATTA KOMPONENT
 * 
 * Euroopa ruleti numbrite järjekord (päripäeva suunas)
 * See järjekord vastab standardsele Euroopa ruletile
 */
const ROULETTE_ORDER = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27,
    13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33,
    1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12,
    35, 3, 26
];

interface RouletteWheelProps {
    spinning: boolean;
    result: { number: number; color: string } | null;
    onSpin: () => void;
    onOpenGuide?: () => void;
}

export default function RouletteWheel({ spinning, result, onSpin, onOpenGuide }: RouletteWheelProps) {
    // Alusta nii, et 0 (esimene number) on ülaosas osuti all
    const [angle, setAngle] = useState(0);
    const [displayWinner, setDisplayWinner] = useState<number | null>(null);

    const anglePerSlice = 360 / ROULETTE_ORDER.length; // ~9.73 kraadi per sektor

    /**
     * Kui tulemus on olemas ja spinning on true, arvuta täpne nurk
     * kuhu ratas peaks pöörlema, et osuti (üleval) näitaks õiget numbrit
     */
    useEffect(() => {
        if (spinning && result) {
            // Leia võiduarvu indeks ROULETTE_ORDER massiivis
            const targetIndex = ROULETTE_ORDER.indexOf(result.number);
            
            if (targetIndex === -1) {
                console.error("Number not found in roulette order:", result.number);
                return;
            }
            
            /**
             * OLULINE: Arvutus osuti (üleval) jaoks
             * 
             * Kuna osuti on üleval (12 o'clock positsioonil) ja ratas pöörleb,
             * peame arvutama täpse nurga, et õige number jõuaks osuti alla.
             * 
             * - targetIndex * anglePerSlice annab meile numbri positsiooni kraadides
             * - Pöörame VASTUPÄEVA (negatiivne nurk)
             * - Lisame 5-7 täispööret et animatsioon oleks piisavalt pikk
             * - Arvestame praegust positsiooni, et alati saavutada õige tulemus
             */
            
            // Normaliseeri praegune nurk vahemikku 0-360
            const normalizedCurrentAngle = ((angle % 360) + 360) % 360;
            
            // Arvuta sihtmärk nurk (negatiivne = vastupäeva)
            const targetAngle = -(targetIndex * anglePerSlice);
            
            // Normaliseeri sihtmärk vahemikku 0-360
            const normalizedTargetAngle = ((targetAngle % 360) + 360) % 360;
            
            // Arvuta lühim tee sihtmärgini (vastupäeva)
            let angleDiff = normalizedCurrentAngle - normalizedTargetAngle;
            if (angleDiff < 0) {
                angleDiff += 360;
            }
            
            // Lisa 5-7 täispööret (vastupäeva)
            const fullRotations = 5 + Math.floor(Math.random() * 3);
            const extraRotation = fullRotations * 360;
            
            // Lõplik nurk = praegune nurk - (lühim tee + lisapöörded)
            const finalAngle = angle - (angleDiff + extraRotation);
            
            setAngle(finalAngle);
            
            // Näita võitjat pärast 4-sekundist animatsiooni
            setTimeout(() => {
                setDisplayWinner(result.number);
            }, 4000);
        } else if (!spinning) {
            setDisplayWinner(null);
        }
    }, [spinning, result]);

    return (
        <div className="flex flex-col items-center w-full">
            {/* Ruletiratta konteiner */}
            <div className="relative w-[280px] h-[280px] sm:w-[350px] sm:h-[350px] md:w-[420px] md:h-[420px] flex items-center justify-center">
                {/* Välimine dekoratiivne raam */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-800 via-amber-900 to-amber-950 shadow-2xl" />
                
                {/* Kuldne serv */}
                <div className="absolute inset-1 sm:inset-2 rounded-full border-4 sm:border-[8px] border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.6)]" />
                
                {/* PÖÖRLUV RULETI PILT */}
                <div className="absolute w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] md:w-[380px] md:h-[380px] rounded-full overflow-hidden shadow-inner">
                    <img
                        src="/images/roulette-wheel.png"
                        alt="Roulette Wheel"
                        className="absolute inset-0 w-full h-full transition-transform duration-[4000ms]"
                        style={{ 
                            transform: `rotate(${angle}deg)`,
                            transitionTimingFunction: spinning ? 'cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'ease-out'
                        }}
                    />
                    
                    {/* Võidunumbri kuvamine keskele */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="bg-yellow-500/90 backdrop-blur-sm rounded-full w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 flex items-center justify-center border-2 sm:border-4 border-yellow-400 shadow-xl">
                            <div className={`text-xl sm:text-2xl md:text-3xl font-black transition-all duration-500 ${
                                displayWinner !== null ? 'text-amber-950 scale-110' : 'text-amber-900/50'
                            }`}>
                                {displayWinner ?? '?'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Fikseeritud osutaja (ülaosas) - TÄHTIS: See näitab võidunumbrit */}
                <div className="absolute -top-1 sm:-top-2 left-1/2 -translate-x-1/2 z-20 drop-shadow-2xl">
                    {/* Kolmnurkne osuti */}
                    <div className="w-0 h-0 border-l-[14px] sm:border-l-[20px] border-r-[14px] sm:border-r-[20px] border-t-[24px] sm:border-t-[36px] border-transparent border-t-red-600 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]" />
                </div>
            </div>

            {/* Kerutamise nupp */}
            <button
                onClick={onSpin}
                disabled={spinning}
                className={`mt-6 sm:mt-8 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-base sm:text-lg transition-all shadow-lg w-full max-w-xs ${
                    spinning
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black hover:from-yellow-400 hover:to-yellow-500 hover:scale-105 hover:shadow-xl active:scale-95'
                }`}
            >
                {spinning ? '⏳ Keerutamine...' : '🎰 KEERUTA'}
            </button>

            {/* Roulette Guide Button */}
            <div className="mt-4 sm:mt-6 flex justify-center">
                <button
                    onClick={onOpenGuide}
                    className="text-yellow-400 hover:text-yellow-300 underline text-xs sm:text-sm font-medium transition-colors"
                    title="Kuidas mängida Ruletti"
                >
                    📖 Kuidas mängida?
                </button>
            </div>
        </div>
    );
}
