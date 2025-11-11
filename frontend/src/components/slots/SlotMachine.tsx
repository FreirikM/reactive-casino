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

export default function SlotMachine() {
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

            // Kui võitsid, käivita võidu efekt
            if (result.winType !== 'loss') {
                setWinEffect(true);
                setTimeout(() => setWinEffect(false), 2000); // Efekt kestab 2 sekundit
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
        <div className="flex flex-col items-center justify-center min-h-[70vh] relative">
            {/* Slots masina LED raam - kollane raam mis muutub võidu puhul */}
            <div
                className={`relative border-[6px] rounded-[2rem] p-6 w-[700px] shadow-[0_0_30px_rgba(255,235,0,0.4)] ${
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
                {/* Rullikud - 5 ruutu mis näitavad sümboleid */}
                <div className="flex justify-center gap-4 bg-black/80 rounded-xl p-6 w-full h-[200px] items-center text-7xl font-bold text-yellow-300 shadow-inner">
                    {reels.map((symbol, i) => (
                        <div
                            key={i}
                            className="w-[100px] h-[100px] flex items-center justify-center bg-gray-800 rounded-2xl border-2 border-yellow-500"
                        >
                            {symbol}
                        </div>
                    ))}
                </div>

                {/* Kangi osa - punane kang paremal pool */}
                <div className="absolute top-0 right-[-60px] flex flex-col items-center h-full justify-start">
                    <div className="w-3 bg-red-700 rounded-full border border-yellow-500 h-[140px] relative">
                        <button
                            onClick={spin}
                            disabled={spinning}
                            className={`absolute w-12 h-12 rounded-full bg-yellow-400 border-4 border-red-700 shadow-md top-[-15px] transition-transform duration-200 ${
                                spinning
                                    ? "translate-y-[90px]"
                                    : "hover:scale-110"
                            }`}
                            title="Tõmba kangi!"
                        />
                    </div>
                </div>
            </div>

            {/* Panuse valik - nupud erinevate panuselekuste jaoks */}
            <div className="flex flex-wrap justify-center gap-3 mt-8">
                {[5, 10, 20, 50, 100, 1000].map((amount) => (
                    <button
                        key={amount}
                        onClick={() => handleBet(amount)}
                        className={`px-4 py-2 rounded-lg border-2 text-lg font-semibold transition-all ${
                            bet === amount
                                ? "bg-yellow-400 text-black border-yellow-500"
                                : "bg-black/50 text-yellow-400 border-yellow-500 hover:bg-yellow-400 hover:text-black"
                        }`}
                    >
                        {amount}
                    </button>
                ))}
            </div>

            {/* TalCoin saldo kuvamine */}
            <div className="mt-4 text-lg font-bold text-yellow-300">
                 TalCoins: {talCoins}
            </div>

            {/* Auto Spin nupp - automaatse mängu jaoks */}
            <div className="mt-4 flex gap-4">
                <button
                    onClick={toggleAutoSpin}
                    className={`px-6 py-2 rounded-lg font-bold border-2 transition-all ${
                        autoSpin
                            ? "bg-red-600 text-white border-red-400 hover:bg-red-700"
                            : "bg-green-600 text-white border-green-400 hover:bg-green-700"
                    }`}
                >
                    {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Käivita Auto Spin"}
                </button>
            </div>

            {/* Tulemuse sõnum - võit/kaotus info */}
            <div className="text-center mt-4">
                <p
                    className={`text-2xl font-bold transition-all duration-500 ${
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
                    <div className="text-6xl animate-ping text-yellow-400 font-bold drop-shadow-[0_0_15px_rgba(255,235,0,0.9)]">
                        HURRAA! 🎊
                    </div>
                </div>
            )}
        </div>
    );
}
