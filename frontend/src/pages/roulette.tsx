/**
 * RULETIMÄNG - Peamine lehekülg
 */

import { useState, useEffect, useRef } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import RouletteInfoButton from "@/components/roulette/RouletteInfoButton";

import ColorSelector from "@/components/roulette/ColorSelector";
import NumberGrid from "@/components/roulette/NumberGrid";
import RouletteWheel from "@/components/roulette/RouletteWheel";

// API ja teenused
import { RouletteApiService } from "@/services/roulette.service";
import { UserDataService } from "@/services/userData.service";
import ProtectedRoute from "@/utils/ProtectedRoute";

// Ruleti sektori tüüp (number + värv)
type Sector = { number: number; color: string };

export default function Rulett() {
    // === OLEKUD ===
    const [bet, setBet] = useState<number>(10);
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>("red");
    const [spinning, setSpinning] = useState(false);
    const [result, setResult] = useState<Sector | null>(null);
    const [message, setMessage] = useState<string>("");
    const [talCoins, setTalCoins] = useState<number>(0);
    const [autoSpin, setAutoSpin] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    
    // Result overlay animatsioon
    const [showResultOverlay, setShowResultOverlay] = useState(false);
    const [overlayExiting, setOverlayExiting] = useState(false);
    
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null);

    // Panuste valikud
    const betOptions = [5, 10, 25, 50, 100, 250, 500, 1000];

    // Värvivalikud
    const colors = ["red", "black", "green"];

    // Ruleti ratas (37 numbrit: 0-36)
    const wheel: Sector[] = [
        { number: 0, color: "green" },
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
        const cachedBalance = UserDataService.getTalCoin();
        setTalCoins(cachedBalance);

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
     * Näita result overlay't (grow in & shrink out animatsiooniga)
     */
    const showResultMessage = (msg: string) => {
        setMessage(msg);
        setShowResultOverlay(true);
        setOverlayExiting(false);

        // Alusta fade-out animatsiooni 1.7 sekundi pärast
        setTimeout(() => {
            setOverlayExiting(true);
        }, 1700);

        // Peida overlay täielikult 2 sekundi pärast
        setTimeout(() => {
            setShowResultOverlay(false);
            setOverlayExiting(false);
        }, 2000);
    };

    /**
     * Keeruta ratast ja mängi API kaudu
     */
    const spinWheel = async () => {
        if (spinning) return;
        
        if (!selectedNumber && !selectedColor) return;

        if (bet > talCoins) {
            setMessage("❌ Ebapiisav saldo!");
            return;
        }

        try {
            // 1. Alusta keerutamist
            setSpinning(true);
            setMessage("");

            // 2. Kutsu backend API-t
            const betType = selectedNumber !== null ? 'number' : 'color';
            const response = await RouletteApiService.playGame({
                betAmount: bet,
                betType: betType,
                betValueNumber: selectedNumber !== null ? selectedNumber : undefined,
                betValueColor: selectedColor !== null ? selectedColor : undefined
            });

            // 3. Seadista tulemus (käivitab rattaanimatsiooni)
            const apiResult = {
                number: response.result_number,
                color: response.result_color
            };
            setResult(apiResult);

            // 4. Oota animatsiooni lõppu (4 sekundit)
            setTimeout(() => {
                // Uuenda saldot PÄRAST animatsiooni
                updateBalance(response.newBalance);
                
                // Näita result overlay't animatsiooniga
                showResultMessage(response.message);
                
                // Lõpeta keerutamine
                setSpinning(false);
            }, 4000);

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
        if (spinning) return;
        setSelectedNumber(num);
        setSelectedColor(null);
        setMessage("");
    };

    /**
     * Käsitle värvi valimist
     */
    const handleColorClick = (c: string) => {
        if (spinning) return;
        setSelectedColor(c);
        setSelectedNumber(null);
        setMessage("");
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
     * Auto-spin tsükkel
     */
    useEffect(() => {
        if (autoSpin) {
            if (bet > talCoins) {
                setAutoSpin(false);
                setMessage("❌ Ebapiisav saldo! Auto Spin peatatud.");
                return;
            }

            if (!spinning && (selectedNumber || selectedColor)) {
                autoSpinRef.current = setTimeout(() => {
                    spinWheel();
                }, 1500);
            }
        } else if (autoSpinRef.current) {
            clearTimeout(autoSpinRef.current);
        }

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
    
                {/* Taustaülekatteküüd */}
                <div
                    className="fixed inset-0 bg-cover bg-center brightness-[0.35] -z-10"
                    style={{
                        backgroundImage: "url(/images/Roulette.png)",
                    }}
                />
    
                {/* Tulemuse overlay ekraani keskel */}
                {showResultOverlay && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
                        <div 
                            className={`
                                px-8 py-6 rounded-2xl border-4 backdrop-blur-xl shadow-2xl
                                ${overlayExiting ? 'result-overlay-exit' : 'result-overlay-enter'}
                                ${
                                    message.includes('🎉') || message.includes('VÕIT')
                                        ? 'bg-green-500/30 border-green-400'
                                        : message.includes('❌') || message.includes('Kaotus')
                                        ? 'bg-red-500/30 border-red-400'
                                        : 'bg-blue-500/30 border-blue-400'
                                }
                            `}
                            style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                            }}
                        >
                            <p className="text-center font-black text-2xl md:text-4xl text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]">
                                {message}
                            </p>
                        </div>
                    </div>
                )}
    
                {/* Peamine sisu */}
                <div className="relative z-10 flex flex-col items-center py-4 sm:py-8 px-2 sm:px-4 flex-1">
                    {/* Pealkiri */}
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 sm:mb-10 flex items-center justify-center gap-3 lg:gap-4">
                        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">🎡</span>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]">
                            RULETT
                        </span>
                        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">🎰</span>
                    </h1>
    
                    {/* Desktop paigutus - võrdsete kõrgustega veerud */}
                    <div className="hidden lg:grid lg:grid-cols-3 gap-6 w-full max-w-7xl px-4 auto-rows-fr">
                        {/* VASAK VEERG: Saldo ja panuste valik */}
                        <div className="flex flex-col gap-6 h-full">
                            {/* Saldo kuvamine */}
                            <div className="p-6 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 shadow-xl">
                                <div className="text-center">
                                    <p className="text-sm text-gray-400 mb-1">Sinu saldo:</p>
                                    <p className="text-3xl font-black text-yellow-400">{talCoins} 💰</p>
                                </div>
                            </div>
    
                            {/* Panuste valikud */}
                            <div className="p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl flex-1 flex flex-col">
                                <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Vali Panus</h3>
                                <div className="grid grid-cols-2 gap-3 flex-1 content-start">
                                    {betOptions.map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => setBet(amount)}
                                            disabled={spinning}
                                            className={`py-2 px-3 rounded-lg font-bold text-sm transition-all border-2 ${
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
    
                        {/* KESKMINE VEERG: Ruleti ratas */}
                        <div className="flex flex-col gap-6 items-center h-full">
                            <div className="p-8 bg-black/40 backdrop-blur-md rounded-3xl border border-yellow-500/30 shadow-2xl w-full flex-1 flex items-center justify-center">
                                <RouletteWheel
                                    spinning={spinning}
                                    result={result}
                                    onSpin={spinWheel}
                                    onOpenGuide={handleOpenGuide}
                                />
                            </div>
    
                            {/* Auto Spin nupp */}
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
                        </div>
    
                        {/* PAREM VEERG: Panustamise valikud */}
                        <div className="flex flex-col gap-6 h-full">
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
                            <div className={`p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl flex-1 flex flex-col ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Või Vali Number</h3>
                                <div className="flex-1 flex items-center justify-center">
                                    <NumberGrid
                                        wheel={wheel}
                                        selectedNumber={selectedNumber}
                                        onNumberSelect={handleNumberClick}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
    
                    {/* Mobiili paigutus */}
                    <div className="lg:hidden flex flex-col gap-6 sm:gap-8 items-center w-full max-w-7xl px-2 sm:px-4">
                        {/* Saldo */}
                        <div className="mb-4 p-3 sm:p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 shadow-xl w-full max-w-xs sm:max-w-none sm:w-auto">
                            <div className="text-center">
                                <p className="text-xs sm:text-sm text-gray-400 mb-1">Sinu saldo:</p>
                                <p className="text-2xl sm:text-3xl font-black text-yellow-400">{talCoins} 💰</p>
                            </div>
                        </div>
    
                        {/* Põhipaigutus */}
                        <div className="flex flex-col gap-6 sm:gap-8 items-center w-full">
                            {/* Ratas ja tulemused */}
                            <div className="flex flex-col items-center gap-4 sm:gap-6 w-full order-1">
                                <div className="p-4 sm:p-6 md:p-8 bg-black/40 backdrop-blur-md rounded-3xl border border-yellow-500/30 shadow-2xl w-full max-w-lg">
                                    <RouletteWheel
                                        spinning={spinning}
                                        result={result}
                                        onSpin={spinWheel}
                                        onOpenGuide={handleOpenGuide}
                                    />
                                </div>
    
                                {/* Auto Spin nupp */}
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
                            </div>
    
                            {/* Panustamise valikud */}
                            <div className="flex flex-col gap-4 sm:gap-6 items-center w-full order-2">
                                {/* Panuse valik */}
                                <div className={`p-4 sm:p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl w-full max-w-md ${spinning ? 'opacity-50 pointer-events-none' : ''}`}>
                                    <h3 className="text-base sm:text-lg font-bold text-yellow-400 mb-3 sm:mb-4 text-center">Vali Panus</h3>
                                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                                        {betOptions.map((amount) => (
                                            <button
                                                key={amount}
                                                onClick={() => setBet(amount)}
                                                disabled={spinning}
                                                className={`py-2 px-2 rounded-lg font-bold text-xs sm:text-sm transition-all border-2 ${
                                                    bet === amount
                                                        ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black border-yellow-600 shadow-lg shadow-yellow-500/50"
                                                        : "bg-gray-900/80 text-white border-gray-700 hover:bg-yellow-500/20 hover:border-yellow-500 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                                }`}
                                            >
                                                {amount} 💰
                                            </button>
                                        ))}
                                    </div>
                                    
                                    {/* Panuse info */}
                                    <div className="mt-4 p-3 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40">
                                        <div className="text-center">
                                            <p className="text-xs text-gray-400 mb-1">Sinu panus:</p>
                                            <p className="text-xl font-bold text-yellow-400">{bet} 💰</p>
                                            {selectedNumber !== null && (
                                                <p className="text-xs text-green-400 mt-2">
                                                    ✓ Number {selectedNumber}
                                                </p>
                                            )}
                                            {selectedColor && selectedNumber === null && (
                                                <p className="text-xs text-green-400 mt-2">
                                                    ✓ Värv {selectedColor.toUpperCase()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
    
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
                            </div>
                        </div>
                    </div>
                </div>
    
                <BottomTicker />
                <RouletteInfoButton isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
            </div>
        </ProtectedRoute>
    );
}