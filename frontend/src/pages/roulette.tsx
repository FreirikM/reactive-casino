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
    
    // Laadi kasutaja TalCoin saldo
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

    // Uuenda saldot ja dispatchi event
    const updateBalance = (newBalance: number) => {
        setTalCoins(newBalance);
        UserDataService.updateTalCoin(newBalance);
    };

    // Näita result overlay't (grow in & shrink out animatsiooniga)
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

    // Keeruta ratast ja mängi API kaudu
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

        } catch (error: unknown) {
            console.error('Roulette play error:', error);
            setSpinning(false);
            
            if (error instanceof Error && error.message.includes('Insufficient')) {
                setMessage("❌ Ebapiisav saldo!");
            } else {
                setMessage("❌ Viga mängu mängimisel. Proovi uuesti.");
            }
        }
    };

    // Käsitle numbri valimist
    const handleNumberClick = (num: number) => {
        if (spinning) return;
        setSelectedNumber(num);
        setSelectedColor(null);
        setMessage("");
    };

    // Käsitle värvi valimist
    const handleColorClick = (c: string) => {
        if (spinning) return;
        setSelectedColor(c);
        setSelectedNumber(null);
        setMessage("");
    };

    // Lülita auto-spin režiim sisse/välja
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

    // Auto-spin tsükkel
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
            <div className="relative flex min-h-screen flex-col text-white">
                {/* Taustapildi kiht */}
                <div className="fixed inset-0 -z-10 bg-[url('/images/Roulette.jpg')] bg-cover bg-center brightness-[0.35]" />

                <PageHeader />

                {/* Tulemuse overlay ekraani keskel */}
                {showResultOverlay && (
                    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
                        <div 
                            className={`
                                absolute left-1/2 top-1/2 rounded-2xl border-4 px-8 py-6 shadow-2xl backdrop-blur-xl
                                ${overlayExiting ? 'result-overlay-exit' : 'result-overlay-enter'}
                                ${
                                    message.includes('🎉') || message.includes('VÕIT')
                                        ? 'border-green-400 bg-green-500/30'
                                        : message.includes('❌') || message.includes('Kaotus')
                                        ? 'border-red-400 bg-red-500/30'
                                        : 'border-blue-400 bg-blue-500/30'
                                }
                            `}
                        >
                            <p className="text-center text-2xl font-black text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)] md:text-4xl">
                                {message}
                            </p>
                        </div>
                    </div>
                )}

                {/* Peamine sisu */}
                <div className="relative z-10 flex flex-1 flex-col items-center px-2 py-4 sm:px-4 sm:py-8">
                    {/* Pealkiri */}
                    <h1 className="mb-6 flex items-center justify-center gap-3 text-3xl font-black sm:mb-10 sm:text-4xl md:text-5xl lg:gap-4 lg:text-6xl">
                        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">🎡</span>
                        <span className="bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]">
                            RULETT
                        </span>
                        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl">🎰</span>
                    </h1>

                    {/* Desktop paigutus - võrdsete kõrgustega veerud */}
                    <div className="hidden w-full max-w-7xl auto-rows-fr gap-6 px-4 lg:grid lg:grid-cols-3">
                        {/* VASAK VEERG: Saldo ja panuste valik */}
                        <div className="flex h-full flex-col gap-6">
                            {/* Saldo kuvamine */}
                            <div className="rounded-xl border border-yellow-500/40 bg-black/60 p-6 shadow-xl backdrop-blur-md">
                                <div className="text-center">
                                    <p className="mb-1 text-sm text-gray-400">Sinu saldo:</p>
                                    <p className="text-3xl font-black text-yellow-400">{talCoins} 💰</p>
                                </div>
                            </div>

                            {/* Panuste valikud */}
                            <div className="flex flex-1 flex-col rounded-2xl border border-yellow-500/30 bg-black/40 p-6 shadow-2xl backdrop-blur-md">
                                <h3 className="mb-4 text-center text-lg font-bold text-yellow-400">Vali Panus</h3>
                                <div className="grid flex-1 grid-cols-2 content-start gap-3">
                                    {betOptions.map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => setBet(amount)}
                                            disabled={spinning}
                                            className={`rounded-lg border-2 px-3 py-2 text-sm font-bold transition-all ${
                                                bet === amount
                                                    ? "border-yellow-600 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/50"
                                                    : "border-gray-700 bg-gray-900/80 text-white hover:scale-105 hover:border-yellow-500 hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                            }`}
                                        >
                                            {amount} 💰
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Panuse info */}
                            <div className="rounded-xl border border-yellow-500/40 bg-black/60 p-4 backdrop-blur-md">
                                <div className="text-center">
                                    <p className="mb-1 text-sm text-gray-400">Sinu panus:</p>
                                    <p className="text-2xl font-bold text-yellow-400">{bet} 💰</p>
                                    {selectedNumber !== null && (
                                        <p className="mt-2 text-xs text-green-400">
                                            ✓ Valitud: Number {selectedNumber}
                                        </p>
                                    )}
                                    {selectedColor && selectedNumber === null && (
                                        <p className="mt-2 text-xs text-green-400">
                                            ✓ Valitud: Värv {selectedColor.toUpperCase()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* KESKMINE VEERG: Ruleti ratas */}
                        <div className="flex h-full flex-col items-center gap-6">
                            <div className="flex w-full flex-1 items-center justify-center rounded-3xl border border-yellow-500/30 bg-black/40 p-8 shadow-2xl backdrop-blur-md">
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
                                className={`w-full rounded-xl border-2 px-8 py-3 text-lg font-bold shadow-lg transition-all ${
                                    autoSpin
                                        ? "border-red-500 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-500 hover:to-red-600"
                                        : "border-green-500 bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-500 hover:to-green-600 disabled:cursor-not-allowed disabled:border-gray-600 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500"
                                } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''}`}
                            >
                                {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
                            </button>
                        </div>

                        {/* PAREM VEERG: Panustamise valikud */}
                        <div className="flex h-full flex-col gap-6">
                            {/* Värvivalik */}
                            <div className={`rounded-2xl border border-yellow-500/30 bg-black/40 p-6 shadow-2xl backdrop-blur-md ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                                <h3 className="mb-4 text-center text-lg font-bold text-yellow-400">Vali Värv</h3>
                                <ColorSelector
                                    colors={colors}
                                    selectedColor={selectedColor}
                                    onColorSelect={handleColorClick}
                                />
                            </div>

                            {/* Numbrivalik */}
                            <div className={`flex flex-1 flex-col rounded-2xl border border-yellow-500/30 bg-black/40 p-6 shadow-2xl backdrop-blur-md ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                                <h3 className="mb-4 text-center text-lg font-bold text-yellow-400">Või Vali Number</h3>
                                <div className="flex flex-1 items-center justify-center">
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
                    <div className="flex w-full max-w-7xl flex-col items-center gap-6 px-2 sm:gap-8 sm:px-4 lg:hidden">
                        {/* Saldo */}
                        <div className="mb-4 w-full max-w-xs rounded-xl border border-yellow-500/40 bg-black/60 p-3 shadow-xl backdrop-blur-md sm:w-auto sm:max-w-none sm:p-4">
                            <div className="text-center">
                                <p className="mb-1 text-xs text-gray-400 sm:text-sm">Sinu saldo:</p>
                                <p className="text-2xl font-black text-yellow-400 sm:text-3xl">{talCoins} 💰</p>
                            </div>
                        </div>

                        {/* Põhipaigutus */}
                        <div className="flex w-full flex-col items-center gap-6 sm:gap-8">
                            {/* Ratas ja tulemused */}
                            <div className="order-1 flex w-full flex-col items-center gap-4 sm:gap-6">
                                <div className="w-full max-w-lg rounded-3xl border border-yellow-500/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:p-6 md:p-8">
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
                                    className={`w-full max-w-xs rounded-xl border-2 px-6 py-2.5 text-base font-bold shadow-lg transition-all sm:px-8 sm:py-3 sm:text-lg ${
                                        autoSpin
                                            ? "border-red-500 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-500 hover:to-red-600"
                                            : "border-green-500 bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-500 hover:to-green-600 disabled:cursor-not-allowed disabled:border-gray-600 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500"
                                    } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''}`}
                                >
                                    {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
                                </button>
                            </div>

                            {/* Panustamise valikud */}
                            <div className="order-2 flex w-full flex-col items-center gap-4 sm:gap-6">
                                {/* Panuse valik */}
                                <div className={`w-full max-w-md rounded-2xl border border-yellow-500/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:p-6 ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                                    <h3 className="mb-3 text-center text-base font-bold text-yellow-400 sm:mb-4 sm:text-lg">Vali Panus</h3>
                                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                                        {betOptions.map((amount) => (
                                            <button
                                                key={amount}
                                                onClick={() => setBet(amount)}
                                                disabled={spinning}
                                                className={`rounded-lg border-2 px-2 py-2 text-xs font-bold transition-all sm:text-sm ${
                                                    bet === amount
                                                        ? "border-yellow-600 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/50"
                                                        : "border-gray-700 bg-gray-900/80 text-white hover:scale-105 hover:border-yellow-500 hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                                }`}
                                            >
                                                {amount} 💰
                                            </button>
                                        ))}
                                    </div>
                                    
                                    {/* Panuse info */}
                                    <div className="mt-4 rounded-xl border border-yellow-500/40 bg-black/60 p-3 backdrop-blur-md">
                                        <div className="text-center">
                                            <p className="mb-1 text-xs text-gray-400">Sinu panus:</p>
                                            <p className="text-xl font-bold text-yellow-400">{bet} 💰</p>
                                            {selectedNumber !== null && (
                                                <p className="mt-2 text-xs text-green-400">
                                                    ✓ Number {selectedNumber}
                                                </p>
                                            )}
                                            {selectedColor && selectedNumber === null && (
                                                <p className="mt-2 text-xs text-green-400">
                                                    ✓ Värv {selectedColor.toUpperCase()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Värvivalik */}
                                <div className={`w-full max-w-md rounded-2xl border border-yellow-500/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:p-6 ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                                    <h3 className="mb-3 text-center text-base font-bold text-yellow-400 sm:mb-4 sm:text-lg">Vali Värv</h3>
                                    <ColorSelector
                                        colors={colors}
                                        selectedColor={selectedColor}
                                        onColorSelect={handleColorClick}
                                    />
                                </div>

                                {/* Numbrivalik */}
                                <div className={`w-full max-w-md rounded-2xl border border-yellow-500/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:p-6 ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                                    <h3 className="mb-3 text-center text-base font-bold text-yellow-400 sm:mb-4 sm:text-lg">Või Vali Number</h3>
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
