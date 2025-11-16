/**
 * Slots Masina Komponent
 * 
 * Peamine slots mängu komponent mis kuvab:
 * - 5 rullikut sümbolitega
 * - Panuse valimise nupud
 * - TalCoini saldo
 * - Mängu tulemuste sõnumeid
 * - Auto Spin funktsionaalsus
 * 
 * Kõik mängu loogika (tulemused, võidud) arvutatakse turvaliselt serveris.
 */

import { useState, useEffect, useRef } from "react";
import { TalcoinApiService, getCachedTalCoin } from "@/services/talcoin.service";

interface SlotMachineProps {
    onGameComplete?: () => void
    onOpenGuide?: () => void
}

export default function SlotMachine({ onGameComplete, onOpenGuide }: SlotMachineProps = {}) {
    // Võimalikud sümbolid slots'i rullikutel
    const symbols = ["🍒", "🍋", "🍉", "⭐", "💎", "7️⃣"];
    
    // State muutujad (React hooks)
    const [reels, setReels] = useState(["❔", "❔", "❔", "❔", "❔"]); // 5 rullikut, alguses küsimärgid
    const [spinning, setSpinning] = useState(false); // Kas praegu keerleb
    const [message, setMessage] = useState(""); // Teate tekst kasutajale
    const [winEffect, setWinEffect] = useState(false); // Võidu animatsiooni efekt
    const [bet, setBet] = useState<number | null>(null); // Valitud panus
    const [talCoins, setTalCoins] = useState<number>(0); // Kasutaja TalCoini saldo
    const [autoSpin, setAutoSpin] = useState(false); // Kas Auto Spin on aktiivne
    const [loading, setLoading] = useState(true); // Kas andmed laetakse
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null); // Viide Auto Spin taimeril
    const [winStreak, setWinStreak] = useState(0); // Võitude jada (sessiooni põhine)
    const [totalWins, setTotalWins] = useState(0); // Kokku võite selles sessioonis

    // Laadi kasutaja TalCoini saldo kui komponent laetakse (mount)
    useEffect(() => {
        const fetchBalance = async () => {
            try {
                // Esiteks lae kiirelt cache'ist (kohene kuvamine)
                const cachedBalance = getCachedTalCoin();
                setTalCoins(cachedBalance);

                // Siis lae värske andmed serverist
                const stats = await TalcoinApiService.getStats();
                setTalCoins(stats.talCoinAmount);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch TalCoin balance:", error);
                setMessage("❌ Viga TalCoin saldo laadimisel");
                setLoading(false);
            }
        };

        fetchBalance();

        // Kuula TalCoini uuendusi teistest komponentidest (nt. clicker)
        const handleTalcoinUpdate = async () => {
            const stats = await TalcoinApiService.getStats();
            setTalCoins(stats.talCoinAmount);
        };

        // Registreeri event listener
        window.addEventListener('talcoin-update', handleTalcoinUpdate);
        
        // Cleanup: eemalda listener kui komponent eemaldatakse (unmount)
        return () => window.removeEventListener('talcoin-update', handleTalcoinUpdate);
    }, []); // Tühi array [] = käivita ainult korra komponendi laadimisel

    /**
     * Lõpeta spin - küsi tulemust serverist ja kuva see
     * 
     * Server arvutab:
     * - Kas võitsid või kaotasid
     * - Kui palju võitsid
     * - Uue saldo
     * - Rullikute sümbolid mis vastavad tulemusele
     */
    const finalizeSpin = async () => {
        try {
            // Küsi tulemust serverist (TURVALISELT - server kontrollib kõike)
            const result = await TalcoinApiService.playSlots(bet!);

            // Kuva serveri genereeritud tulemused
            setReels(result.reels); // Rullikute sümbolid
            setTalCoins(result.newBalance); // Uus saldo
            setMessage(result.message); // Võidu/kaotuse sõnum

            // Kui võitsid, käivita võidu efekt ja uuenda statistikat
            if (result.winType !== 'loss') {
                setWinEffect(true);
                setWinStreak(prev => prev + 1);
                setTotalWins(prev => prev + 1);
                setTimeout(() => setWinEffect(false), 2000); // Efekt kestab 2 sekundit
            } else {
                setWinStreak(0); // Nullita jada kui kaotad
            }

            // Notify parent component that game is complete
            if (onGameComplete) {
                onGameComplete();
            }

            setSpinning(false); // Lõpeta keerutamine
        } catch (error: any) {
            // Kui tekkis viga (nt. internetiühendus katkes)
            console.error("Slots game error:", error);
            setMessage(`❌ Viga: ${error.message}`);
            setSpinning(false);
            setAutoSpin(false); // Peata Auto Spin
            
            // Värskenda saldot juhuks kui midagi läks valesti
            try {
                const stats = await TalcoinApiService.getStats();
                setTalCoins(stats.talCoinAmount);
            } catch (refreshError) {
                console.error("Failed to refresh balance:", refreshError);
            }
        }
    };

    /**
     * Spin funktsioon - käivitab ühe mänguvooru
     * 
     * 1. Kontrollitakse tingimusi (kas keerleb juba, kas panus valitud, kas piisavalt raha)
     * 2. Näidatakse visuaalset animatsiooni (rullikud keerleb)
     * 3. Kutsutakse finalizeSpin() mis saadab päringu serverisse
     */
    const spin = async () => {
        // Kontrolli kas võib mängida (ei keeri juba, panus valitud, ei laadita andmeid)
        if (spinning || bet === null || loading) return;
        
        // Kontrolli kas piisavalt TalCoini
        if (talCoins < bet) {
            setMessage("❌ Sul pole piisavalt TalCoine selle panuse jaoks!");
            setAutoSpin(false); // Peata Auto Spin kui raha otsas
            return;
        }

        // Alusta keerutamist
        setSpinning(true);
        setMessage(""); // Puhasta eelmine sõnum
        setWinEffect(false); // Lülita eelmine võidu efekt välja

        // Visuaalne animatsioon: rullikud keerleb (ainult visuaalne, ei mõjuta tulemust)
        let spinCount = 0;
        const spinInterval = setInterval(() => {
            // Näita juhuslikke sümboleid keerlemisel
            setReels([
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
            ]);
            spinCount++;
            
            // Pärast 15 keerutust peata ja küsi tõelist tulemust serverist
            if (spinCount > 15) {
                clearInterval(spinInterval);
                finalizeSpin(); // Siin toimub tõeline mäng serveris
            }
        }, 100); // Uuenda iga 100ms tagant
    };

    /**
     * Panu valik - määrab kui palju TalCoini panused
     */
    const handleBet = (amount: number) => {
        setBet(amount);
        setMessage(`Panus seatud: ${amount} TalCoini`);
    };

    /**
     * Auto Spin loogika - automaatselt käivitab uusi spinnе
     * 
     * Kui Auto Spin on sisse lülitatud ja:
     * - Rullikud ei keerleb hetkel
     * - Panus on valitud
     * - Piisavalt TalCoini
     * 
     * Siis käivitatakse uus spin 1.5 sekundi pärast
     */
    useEffect(() => {
        if (autoSpin) {
            // Kui Auto Spin aktiivne ja tingimused täidetud
            if (!spinning && bet !== null && talCoins >= bet) {
                // Käivita uus spin 1.5 sekundi pärast
                autoSpinRef.current = setTimeout(() => {
                    spin();
                }, 1500);
            } else if (talCoins < (bet ?? 0)) {
                // Kui raha otsas, peata Auto Spin
                setMessage("💸 Raha otsas, Auto Spin peatatud!");
                setAutoSpin(false);
            }
        } else if (autoSpinRef.current) {
            // Kui Auto Spin välja lülitatud, tühista ootel olev taimer
            clearTimeout(autoSpinRef.current);
        }

        // Cleanup: tühista taimer kui komponent eemaldatakse või muutujad muutuvad
        return () => {
            if (autoSpinRef.current) clearTimeout(autoSpinRef.current);
        };
    }, [autoSpin, spinning, talCoins, bet]); // Jälgi neid muutujaid

    // Klaviatuuri kiirklahvid (Space = spin, A = auto spin)
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            // Ignoreeri kui kasutaja kirjutab inputi või modaal on avatud
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }
            
            // Space = Spin
            if (e.code === 'Space') {
                e.preventDefault();
                if (!spinning && bet !== null && !loading && talCoins >= (bet || 0)) {
                    spin();
                }
            }
            
            // A = Toggle Auto Spin
            if (e.key.toLowerCase() === 'a') {
                e.preventDefault();
                if (bet !== null) {
                    setAutoSpin(prev => !prev);
                }
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [spinning, bet, loading, talCoins]); // Sõltuvused

    /**
     * Lülita Auto Spin sisse/välja
     */
    const toggleAutoSpin = () => {
        // Kontrolli kas panus on valitud
        if (bet === null) {
            setMessage("⚠️ Vali esmalt panus, enne kui alustad Auto Spinni!");
            return;
        }
        // Vaheta Auto Spin olekut (sisse <-> välja)
        setAutoSpin((prev) => !prev);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] md:min-h-[70vh] relative w-full">
            {/* Loading overlay */}
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm rounded-xl">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-yellow-400 font-bold">Laadimine...</p>
                    </div>
                </div>
            )}
            
            {/* Slots masina LED raam - kollane raam mis muutub võidu puhul */}
            <div
                className={`relative border-4 md:border-[6px] rounded-xl md:rounded-[2rem] p-3 sm:p-4 md:p-6 w-full max-w-[95vw] sm:max-w-[600px] md:max-w-[700px] shadow-[0_0_20px_rgba(255,235,0,0.4)] md:shadow-[0_0_30px_rgba(255,235,0,0.4)] ${
                    winEffect
                        ? "border-yellow-400 animate-pulse"
                        : "border-yellow-600"
                }`}
                style={{
                    boxShadow: winEffect
                        ? "0 0 40px rgba(255,235,0,0.9), 0 0 80px rgba(255,235,0,0.7)"
                        : "0 0 30px rgba(255,235,0,0.4)",
                    transition: "box-shadow 0.3s ease-in-out",
                }}
            >
                {/* LED tuled masina ääres */}
                <div className="absolute -top-2 left-0 right-0 flex justify-around px-4">
                    {[...Array(8)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${
                                winEffect
                                    ? "bg-yellow-400 animate-ping"
                                    : "bg-yellow-600/50"
                            }`}
                            style={{
                                animationDelay: `${i * 0.1}s`,
                            }}
                        />
                    ))}
                </div>
                <div className="absolute -bottom-2 left-0 right-0 flex justify-around px-4">
                    {[...Array(8)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-2 h-2 rounded-full ${
                                winEffect
                                    ? "bg-yellow-400 animate-ping"
                                    : "bg-yellow-600/50"
                            }`}
                            style={{
                                animationDelay: `${i * 0.1 + 0.4}s`,
                            }}
                        />
                    ))}
                </div>
                {/* Rullikud - 5 ruutu mis näitavad sümboleid */}
                <div className="flex justify-center gap-1 sm:gap-2 md:gap-4 bg-black/80 rounded-lg md:rounded-xl p-2 sm:p-4 md:p-6 w-full min-h-[120px] sm:min-h-[150px] md:h-[200px] items-center text-3xl sm:text-5xl md:text-7xl font-bold text-yellow-300 shadow-inner">
                    {reels.map((symbol, i) => (
                        <div
                            key={i}
                            className="w-[50px] h-[50px] sm:w-[70px] sm:h-[70px] md:w-[100px] md:h-[100px] flex items-center justify-center bg-gray-800 rounded-lg md:rounded-2xl border border-yellow-500 md:border-2"
                        >
                            {symbol}
                        </div>
                    ))}
                </div>

                {/* Kangi osa - punane kang paremal pool (peidetud väga väikestel ekraanidel) */}
                <div className="hidden sm:flex absolute top-0 right-[-40px] md:right-[-60px] flex-col items-center h-full justify-start">
                    {/* "Pull me!" hint - animeeritud tooltip */}
                    {!spinning && bet !== null && (
                        <div className="absolute top-[-30px] md:top-[-40px] right-[-10px] bg-yellow-400 text-black px-2 py-1 rounded-lg text-xs md:text-sm font-bold animate-bounce shadow-lg whitespace-nowrap">
                            ⬇️ PULL!
                        </div>
                    )}
                    
                    <div className="w-2 md:w-3 bg-gradient-to-b from-red-600 to-red-800 rounded-full border-2 border-yellow-500 h-[100px] md:h-[140px] relative shadow-lg">
                        <button
                            onClick={spin}
                            disabled={spinning}
                            className={`absolute w-8 h-8 md:w-12 md:h-12 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 border-2 md:border-4 border-red-700 shadow-lg top-[-10px] md:top-[-15px] transition-all duration-200 ${
                                spinning
                                    ? "translate-y-[60px] md:translate-y-[90px]"
                                    : "hover:scale-110 hover:shadow-yellow-400/50 hover:shadow-xl animate-pulse"
                            }`}
                            title="Tõmba kangi!"
                            aria-label="Pull lever to spin"
                        >
                            {/* Grip texture indicator */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-1 h-4 md:w-1.5 md:h-6 bg-red-700/50 rounded-full"></div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Panuse valik - nupud erinevate panuselekuste jaoks */}
            <div className="flex flex-col items-center gap-2 mt-4 sm:mt-6 md:mt-8 w-full px-2">
                <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                    {[5, 10, 20, 50, 100, 1000].map((amount) => (
                        <button
                            key={amount}
                            onClick={() => handleBet(amount)}
                            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border-2 text-sm sm:text-base md:text-lg font-semibold transition-all ${
                                bet === amount
                                    ? "bg-yellow-400 text-black border-yellow-500"
                                    : "bg-black/50 text-yellow-400 border-yellow-500 hover:bg-yellow-400 hover:text-black"
                            }`}
                        >
                            {amount}
                        </button>
                    ))}
                </div>
                
                {/* Kiirklahvide vihjed */}
                <div className="hidden md:flex gap-4 text-xs text-gray-400 mt-1">
                    <span className="bg-black/30 px-2 py-0.5 rounded border border-gray-600">
                        <kbd className="text-yellow-400 font-bold">SPACE</kbd> = Spin
                    </span>
                    <span className="bg-black/30 px-2 py-0.5 rounded border border-gray-600">
                        <kbd className="text-yellow-400 font-bold">A</kbd> = Auto Spin
                    </span>
                </div>
            </div>

            {/* TalCoin saldo ja statistika kuvamine */}
            <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
                <div className="text-base sm:text-lg md:text-xl font-bold text-yellow-300 text-center">
                    💰 TalCoins: {talCoins}
                </div>
                
                {/* Sessiooni statistika */}
                <div className="flex gap-3 sm:gap-4 text-xs sm:text-sm">
                    <div className="bg-black/40 px-3 py-1 rounded-lg border border-green-500/30">
                        <span className="text-gray-400">Võite: </span>
                        <span className="text-green-400 font-bold">{totalWins}</span>
                    </div>
                    
                    {winStreak > 0 && (
                        <div className="bg-black/40 px-3 py-1 rounded-lg border border-yellow-500/50 animate-pulse">
                            <span className="text-gray-400">🔥 Jada: </span>
                            <span className="text-yellow-400 font-bold">{winStreak}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Auto Spin ja Spin nupud (Spin nupp mobiilil, kus kangi pole) */}
            <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row gap-2 sm:gap-4 w-full items-center justify-center px-2">
                {/* Spin nupp ainult mobiilil (kui kang on peidetud) */}
                <button
                    onClick={spin}
                    disabled={spinning || bet === null || loading}
                    className={`sm:hidden px-6 py-3 rounded-lg font-bold border-2 transition-all w-full max-w-xs ${
                        spinning || bet === null || loading
                            ? "bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed"
                            : "bg-yellow-600 text-white border-yellow-400 hover:bg-yellow-700"
                    }`}
                >
                    {spinning ? "⏳ Keerleb..." : "🎰 SPIN"}
                </button>
                
                <button
                    onClick={toggleAutoSpin}
                    className={`px-4 py-2 sm:px-6 sm:py-2 rounded-lg font-bold border-2 text-sm sm:text-base transition-all w-full sm:w-auto max-w-xs ${
                        autoSpin
                            ? "bg-red-600 text-white border-red-400 hover:bg-red-700"
                            : "bg-green-600 text-white border-green-400 hover:bg-green-700"
                    }`}
                >
                    {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Käivita Auto Spin"}
                </button>
            </div>

            {/* Slots Guide Button */}
            <div className="mt-10 flex justify-center">
                <button
                    onClick={onOpenGuide}
                    className="text-yellow-400 hover:text-yellow-300 underline text-sm font-medium transition-colors"
                    title="Kuidas mängida Slotse"
                >
                    📖 Slots juhend
                </button>
            </div>

            {/* Tulemuse sõnum - võit/kaotus info */}
            <div className="text-center mt-3 sm:mt-4 px-4">
                <p
                    className={`text-lg sm:text-xl md:text-2xl font-bold transition-all duration-500 ${
                        message.includes("JACKPOT")
                            ? "text-yellow-400 animate-bounce"
                            : "text-gray-300"
                    }`}
                >
                    {message}
                </p>
            </div>

            {/* Hurraa efekt - animatsioon võidu puhul */}
            {winEffect && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-3xl sm:text-4xl md:text-6xl animate-ping text-yellow-400 font-bold drop-shadow-[0_0_15px_rgba(255,235,0,0.9)]">
                        HURRAA! 🎊
                    </div>
                </div>
            )}
        </div>
    );
}
