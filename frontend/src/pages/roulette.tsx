/**
 * RULETIMÄNG - Peamine lehekülg
 * 
 * Klassikaline Euroopa rulett 37 numbriga (0-36).
 * Mängijad saavad panustada:
 * - Värvidele (punane/must) - 2x võit
 * - Konkreetsetele numbritele (0-36) - 36x võit
 * 
 * BACKEND INTEGRATSIOON:
 * - Kõik mängu loogika ja RNG toimub serveris
 * - TalCoin saldo uuendused on atomaarsed
 * - Mängud logitakse andmebaasi
 */

import { useState, useEffect, useRef } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import RouletteInfoButton from "@/components/roulette/RouletteInfoButton";

import ColorSelector from "@/components/roulette/ColorSelector";
import NumberGrid from "@/components/roulette/NumberGrid";
import RouletteWheel from "@/components/roulette/RouletteWheel";
import ResultDisplay from "@/components/roulette/ResultDisplay";

// API ja teenused
import { RouletteApiService } from "@/services/roulette.service";
import { UserDataService } from "@/services/userData.service";
import ProtectedRoute from "@/utils/ProtectedRoute";

// Ruleti sektori tüüp (number + värv)
type Sector = { number: number; color: string };

export default function Rulett() {
    // === OLEKUD ===
    const [bet, setBet] = useState<number>(10); // Panuse summa
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null); // Valitud number
    const [selectedColor, setSelectedColor] = useState<string | null>("red"); // Valitud värv
    const [spinning, setSpinning] = useState(false); // Kas ratas pöörleb
    const [result, setResult] = useState<Sector | null>(null); // Mängu tulemus
    const [message, setMessage] = useState<string>(""); // Mängu tulemuse sõnum
    const [talCoins, setTalCoins] = useState<number>(0); // Kasutaja saldo
    const [isGuideOpen, setIsGuideOpen] = useState(false); // Juhendi modaal

    const [autoSpin, setAutoSpin] = useState(false); // Auto-spin režiim
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null); // Auto-spin taimeri viide

    // Saadaolevad värvid ja panuste suurused
    const colors = ["red", "black", "green"];
    const betAmounts = [5, 10, 20, 50, 100, 1000];

    // Euroopa ruleti numbrite paigutus (ainult UI kuvamiseks)
    // Backend teeb kogu mängu loogika, see massiiv on lihtsalt numbrite kuvamiseks NumberGrid komponendis
    const wheel: Sector[] = [
        { number: 0, color: "green" },  // Null - kasiino eelis
        { number: 1, color: "red" },
        { number: 2, color: "black" },
        { number: 3, color: "red" },
        { number: 4, color: "black" },
        { number: 5, color: "red" },
        { number: 6, color: "black" },
        { number: 7, color: "red" },
        { number: 8, color: "black" },
        { number: 9, color: "red" },
        { number: 10, color: "black" },
        { number: 11, color: "black" },
        { number: 12, color: "red" },
        { number: 13, color: "black" },
        { number: 14, color: "red" },
        { number: 15, color: "black" },
        { number: 16, color: "red" },
        { number: 17, color: "black" },
        { number: 18, color: "red" },
        { number: 19, color: "red" },
        { number: 20, color: "black" },
        { number: 21, color: "red" },
        { number: 22, color: "black" },
        { number: 23, color: "red" },
        { number: 24, color: "black" },
        { number: 25, color: "red" },
        { number: 26, color: "black" },
        { number: 27, color: "red" },
        { number: 28, color: "black" },
        { number: 29, color: "black" },
        { number: 30, color: "red" },
        { number: 31, color: "black" },
        { number: 32, color: "red" },
        { number: 33, color: "black" },
        { number: 34, color: "red" },
        { number: 35, color: "black" },
        { number: 36, color: "red" },
    ];

    // === FUNKTSIOONID ===
    
    /**
     * Laadi kasutaja TalCoin saldo
     */
    useEffect(() => {
        // Loe cached saldo
        const cachedBalance = UserDataService.getTalCoin();
        setTalCoins(cachedBalance);

        // Kuula balance update events
        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            const userData = customEvent.detail;
            setTalCoins(userData.talcoin.amount);
        };

        window.addEventListener('user-data-update', handleDataUpdate);

        return () => {
            window.removeEventListener('user-data-update', handleDataUpdate);
        };
    }, []);

    /**
     * Uuenda saldot ja dispatchi event
     */
    const updateBalance = (newBalance: number) => {
        setTalCoins(newBalance);
        UserDataService.updateTalCoin(newBalance);
    };

    /**
     * Keeruta ratast ja mängi API kaudu
     */
    const spinWheel = async () => {
        // Kontrolli, kas ratas juba pöörleb
        if (spinning) return;
        
        // Kontrolli, kas valik on tehtud
        if (!selectedNumber && !selectedColor) return;

        // Kontrolli saldot
        if (bet > talCoins) {
            setMessage("❌ Ebapiisav saldo!");
            return;
        }

        try {
            // 1. Alusta keerutamist (käivitab animatsiooni)
            setSpinning(true);
            setMessage("🎡 Ratas keerleb...");

            // 2. Kutsu backend API-t
            const betType = selectedNumber !== null ? 'number' : 'color';
            const response = await RouletteApiService.playGame({
                betAmount: bet,
                betType: betType,
                betValueNumber: selectedNumber !== null ? selectedNumber : undefined,
                betValueColor: selectedColor !== null ? selectedColor : undefined
            });

            // 3. Seadista tulemus API vastusest
            const apiResult = {
                number: response.result_number,
                color: response.result_color
            };
            setResult(apiResult);

            // 4. Uuenda saldot
            updateBalance(response.newBalance);

            // 5. Näita tulemust peale animatsiooni
            setTimeout(() => {
                setMessage(response.message);
                setSpinning(false);
            }, 4000); // 4 sekundit vastab animatsiooni kestusele

        } catch (error: any) {
            console.error('Roulette play error:', error);
            setSpinning(false);
            
            if (error.message.includes('Insufficient')) {
                setMessage("❌ Ebapiisav saldo!");
            } else {
                setMessage("❌ Viga mängu mängimisel. Proovi uuesti.");
            }
        }
    };

    /**
     * Käsitle numbri valimist
     */
    const handleNumberClick = (num: number) => {
        if (spinning) return; // Ei luba muuta valikus kui ratas pöörleb
        setSelectedNumber(num);
        setSelectedColor(null); // Tühista värvivalik
        setMessage(""); // Tühista eelmine sõnum
    };

    /**
     * Käsitle värvi valimist
     */
    const handleColorClick = (c: string) => {
        if (spinning) return; // Ei luba muuta valikus kui ratas pöörleb
        setSelectedColor(c);
        setSelectedNumber(null); // Tühista numbri valik
        setMessage(""); // Tühista eelmine sõnum
    };

    /**
     * Lülita auto-spin režiim sisse/välja
     */
    const toggleAutoSpin = () => {
        if (!selectedNumber && !selectedColor) {
            setMessage("⚠️ Vali number või värv enne Auto Spin'i kasutamist!");
            return;
        }

        if (!autoSpin && bet > talCoins) {
            setMessage("❌ Ebapiisav saldo Auto Spin'i jaoks!");
            return;
        }

        setAutoSpin((prev) => !prev);
    };

    /**
     * Auto-spin tsükkel - keerutab ratast automaatselt
     */
    useEffect(() => {
        if (autoSpin) {
            // Kontrolli kas on piisavalt saldot
            if (bet > talCoins) {
                setAutoSpin(false);
                setMessage("❌ Ebapiisav saldo! Auto Spin peatatud.");
                return;
            }

            if (!spinning && (selectedNumber || selectedColor)) {
                autoSpinRef.current = setTimeout(() => {
                    spinWheel();
                }, 1500); // Oota 1.5 sekundit enne järgmist keerutamist
            }
        } else if (autoSpinRef.current) {
            clearTimeout(autoSpinRef.current);
        }

        // Puhasta taimer komponendi eemaldamisel
        return () => {
            if (autoSpinRef.current) clearTimeout(autoSpinRef.current);
        };
    }, [autoSpin, spinning, selectedNumber, selectedColor, talCoins, bet]);

    const handleOpenGuide = () => {
        setIsGuideOpen(true);
    };

    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white flex flex-col">
                <PageHeader />

            {/* Taustakilht */}
            <div
                className="absolute inset-0 bg-cover bg-center brightness-[0.35]"
                style={{
                    backgroundImage: "url(/images/Roulette.png)",
                    zIndex: -1,
                }}
            />

            {/* Peamine sisu */}
            <div className="relative z-10 flex flex-col items-center py-4 sm:py-8 px-2 sm:px-4 flex-1">
                {/* Pealkiri */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 sm:mb-10">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]">
                        🎡 RULETT 🎰
                    </span>
                </h1>

                {/* Saldo ja Panuste valik - Mobile & Tablet */}
                <div className="lg:hidden w-full flex flex-col items-center">
                    {/* Saldo kuvamine */}
                    <div className="mb-4 p-3 sm:p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 shadow-xl w-full max-w-xs sm:max-w-none sm:w-auto">
                        <div className="text-center">
                            <p className="text-xs sm:text-sm text-gray-400 mb-1">Sinu saldo:</p>
                            <p className="text-2xl sm:text-3xl font-bold text-yellow-400">{talCoins} 💰</p>
                        </div>
                    </div>

                    {/* Panuste valik */}
                    <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl w-full max-w-2xl">
                        <h3 className="text-base sm:text-lg font-bold text-yellow-400 mb-3 text-center">Vali Panus</h3>
                        <div className="flex gap-2 sm:gap-3 flex-wrap justify-center">
                            {betAmounts.map((amount) => (
                                <button
                                    key={amount}
                                    onClick={() => setBet(amount)}
                                    disabled={spinning}
                                    className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl border-2 font-bold transition-all text-sm sm:text-base ${
                                        bet === amount
                                            ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black border-yellow-600 shadow-lg shadow-yellow-500/50 scale-110"
                                            : "bg-gray-900/80 text-white border-gray-700 hover:bg-yellow-500/20 hover:border-yellow-500 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                    }`}
                                >
                                    {amount} 💰
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Desktop Layout - 3 columns with max-width */}
                <div className="hidden lg:block w-full max-w-[1400px] mx-auto px-6 mb-8">
                    <div className="grid grid-cols-3 gap-8 items-start">
                        {/* LEFT COLUMN: Bet Selection */}
                        <div className="flex flex-col gap-6">
                            {/* Saldo */}
                            <div className="p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 shadow-xl">
                                <div className="text-center">
                                    <p className="text-sm text-gray-400 mb-1">Sinu saldo:</p>
                                    <p className="text-3xl font-bold text-yellow-400">{talCoins} 💰</p>
                                </div>
                            </div>

                            {/* Panuste valik */}
                            <div className="p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl">
                                <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Vali Panus</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {betAmounts.map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => setBet(amount)}
                                            disabled={spinning}
                                            className={`px-4 py-3 rounded-xl border-2 font-bold transition-all text-base ${
                                                bet === amount
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black border-yellow-600 shadow-lg shadow-yellow-500/50"
                                                    : "bg-gray-900/80 text-white border-gray-700 hover:bg-yellow-500/20 hover:border-yellow-500 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                            }`}
                                        >
                                            {amount} 💰
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Panuse info */}
                            <div className="p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40">
                                <div className="text-center">
                                    <p className="text-sm text-gray-400 mb-1">Sinu panus:</p>
                                    <p className="text-2xl font-bold text-yellow-400">{bet} 💰</p>
                                    {selectedNumber !== null && (
                                        <p className="text-xs text-green-400 mt-2">
                                            ✓ Valitud: Number {selectedNumber}
                                        </p>
                                    )}
                                    {selectedColor && selectedNumber === null && (
                                        <p className="text-xs text-green-400 mt-2">
                                            ✓ Valitud: Värv {selectedColor.toUpperCase()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* MIDDLE COLUMN: Roulette Wheel */}
                        <div className="flex flex-col gap-6 items-center">
                            {/* Ratas */}
                            <div className="p-8 bg-black/40 backdrop-blur-md rounded-3xl border border-yellow-500/30 shadow-2xl w-full">
                                <RouletteWheel
                                    spinning={spinning}
                                    result={result}
                                    onSpin={spinWheel}
                                    onOpenGuide={handleOpenGuide}
                                />
                            </div>

                            {/* AUTO SPIN NUPP */}
                            <button
                                onClick={toggleAutoSpin}
                                disabled={!selectedNumber && !selectedColor}
                                className={`px-8 py-3 rounded-xl font-bold text-lg border-2 transition-all shadow-lg w-full ${
                                    autoSpin
                                        ? "bg-gradient-to-r from-red-600 to-red-700 border-red-500 text-white hover:from-red-500 hover:to-red-600"
                                        : "bg-gradient-to-r from-green-600 to-green-700 border-green-500 text-white hover:from-green-500 hover:to-green-600 disabled:from-gray-700 disabled:to-gray-800 disabled:border-gray-600 disabled:text-gray-500 disabled:cursor-not-allowed"
                                } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''}`}
                            >
                                {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
                            </button>

                            {/* Tulemuste kuvamine */}
                            <ResultDisplay result={result} />

                            {/* Mängu sõnumid */}
                            {message && (
                                <div className={`p-4 rounded-xl border-2 backdrop-blur-md w-full ${
                                    message.includes('🎉') || message.includes('VÕIT')
                                        ? 'bg-green-500/20 border-green-400 text-green-300'
                                        : message.includes('❌') || message.includes('Kaotus')
                                        ? 'bg-red-500/20 border-red-400 text-red-300'
                                        : 'bg-blue-500/20 border-blue-400 text-blue-300'
                                }`}>
                                    <p className="text-center font-bold text-base">{message}</p>
                                </div>
                            )}
                        </div>

                        {/* RIGHT COLUMN: Betting Options */}
                        <div className="flex flex-col gap-6">
                            {/* Värvivalik */}
                            <div className={`p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Vali Värv</h3>
                                <ColorSelector
                                    colors={colors}
                                    selectedColor={selectedColor}
                                    onColorSelect={handleColorClick}
                                />
                            </div>

                            {/* Numbrivalik */}
                            <div className={`p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Või Vali Number</h3>
                                <NumberGrid
                                    wheel={wheel}
                                    selectedNumber={selectedNumber}
                                    onNumberSelect={handleNumberClick}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Layout - Original 2 column layout */}
                <div className="lg:hidden flex flex-col gap-6 sm:gap-8 items-center w-full max-w-7xl px-2 sm:px-4">
                    {/* Põhipaigutus: Panustamine + Ratas */}
                    <div className="flex flex-col gap-6 sm:gap-8 items-center w-full">
                        {/* Ruletiratas + Tulemused */}
                        <div className="flex flex-col items-center gap-4 sm:gap-6 w-full order-1">
                            {/* Ratas */}
                            <div className="p-4 sm:p-6 md:p-8 bg-black/40 backdrop-blur-md rounded-3xl border border-yellow-500/30 shadow-2xl w-full max-w-lg">
                                <RouletteWheel
                                    spinning={spinning}
                                    result={result}
                                    onSpin={spinWheel}
                                    onOpenGuide={handleOpenGuide}
                                />
                            </div>

                            {/* AUTO SPIN NUPP */}
                            <button
                                onClick={toggleAutoSpin}
                                disabled={!selectedNumber && !selectedColor}
                                className={`px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-base sm:text-lg border-2 transition-all shadow-lg w-full max-w-xs ${
                                    autoSpin
                                        ? "bg-gradient-to-r from-red-600 to-red-700 border-red-500 text-white hover:from-red-500 hover:to-red-600"
                                        : "bg-gradient-to-r from-green-600 to-green-700 border-green-500 text-white hover:from-green-500 hover:to-green-600 disabled:from-gray-700 disabled:to-gray-800 disabled:border-gray-600 disabled:text-gray-500 disabled:cursor-not-allowed"
                                } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''}`}
                            >
                                {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
                            </button>

                            {/* Tulemuste kuvamine */}
                            <ResultDisplay result={result} />

                            {/* Mängu sõnumid */}
                            {message && (
                                <div className={`p-3 sm:p-4 rounded-xl border-2 backdrop-blur-md w-full max-w-lg ${
                                    message.includes('🎉') || message.includes('VÕIT')
                                        ? 'bg-green-500/20 border-green-400 text-green-300'
                                        : message.includes('❌') || message.includes('Kaotus')
                                        ? 'bg-red-500/20 border-red-400 text-red-300'
                                        : 'bg-blue-500/20 border-blue-400 text-blue-300'
                                }`}>
                                    <p className="text-center font-bold text-sm sm:text-base">{message}</p>
                                </div>
                            )}
                        </div>

                        {/* Panustamise valikud */}
                        <div className="flex flex-col gap-4 sm:gap-6 items-center w-full order-2">
                            {/* Värvivalik */}
                            <div className={`p-4 sm:p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl w-full max-w-md ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                <h3 className="text-base sm:text-lg font-bold text-yellow-400 mb-3 sm:mb-4 text-center">Vali Värv</h3>
                                <ColorSelector
                                    colors={colors}
                                    selectedColor={selectedColor}
                                    onColorSelect={handleColorClick}
                                />
                            </div>

                            {/* Numbrivalik */}
                            <div className={`p-4 sm:p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl w-full max-w-md ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                <h3 className="text-base sm:text-lg font-bold text-yellow-400 mb-3 sm:mb-4 text-center">Või Vali Number</h3>
                                <NumberGrid
                                    wheel={wheel}
                                    selectedNumber={selectedNumber}
                                    onNumberSelect={handleNumberClick}
                                />
                            </div>

                            {/* Panuse info */}
                            <div className="p-3 sm:p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 w-full max-w-md">
                                <div className="text-center">
                                    <p className="text-xs sm:text-sm text-gray-400 mb-1">Sinu panus:</p>
                                    <p className="text-xl sm:text-2xl font-bold text-yellow-400">{bet} 💰</p>
                                    {selectedNumber !== null && (
                                        <p className="text-xs text-green-400 mt-2">
                                            ✓ Valitud: Number {selectedNumber}
                                        </p>
                                    )}
                                    {selectedColor && selectedNumber === null && (
                                        <p className="text-xs text-green-400 mt-2">
                                            ✓ Valitud: Värv {selectedColor.toUpperCase()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

                <BottomTicker />

                {/* Roulette Guide Modal - rendered at page level */}
                {isGuideOpen && (
                    <div style={{ position: 'relative', zIndex: 10000 }}>
                        <RouletteInfoButton 
                            isOpen={isGuideOpen} 
                            onClose={() => setIsGuideOpen(false)} 
                        />
                    </div>
                )}
            </div>
        </ProtectedRoute>
    );
}
