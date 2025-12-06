/**
 * RouletteGame - Main game component
 * 
 * Contains all game logic, state management, and layouts.
 * Similar pattern to BlackjackGame.tsx
 */

import { useState, useEffect, useRef, useCallback } from "react";
import RouletteWheel from "./RouletteWheel";
import ColorSelector from "./ColorSelector";
import NumberGrid from "./NumberGrid";
import RouletteBetSelector from "./RouletteBetSelector";
import RouletteBalance, { RouletteBetInfo } from "./RouletteBalance";
import RouletteResultOverlay from "./RouletteResultOverlay";
import { RouletteApiService } from "@/services/roulette.service";
import { UserDataService } from "@/services/userData.service";

// Ruleti sektori tüüp (number + värv)
type Sector = { number: number; color: string };

interface RouletteGameProps {
    onOpenGuide?: () => void;
}

export default function RouletteGame({ onOpenGuide }: RouletteGameProps) {
    // === OLEKUD ===
    const [bet, setBet] = useState<number>(10);
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>("red");
    const [spinning, setSpinning] = useState(false);
    const [result, setResult] = useState<Sector | null>(null);
    const [message, setMessage] = useState<string>("");
    const [talCoins, setTalCoins] = useState<number>(0);
    const [autoSpin, setAutoSpin] = useState(false);

    // Result overlay animatsioon
    const [showResultOverlay, setShowResultOverlay] = useState(false);
    const [overlayExiting, setOverlayExiting] = useState(false);

    const autoSpinRef = useRef<NodeJS.Timeout | null>(null);
    // Track if we're in spinning animation to block external balance updates
    const isSpinningAnimationRef = useRef(false);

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

    // Uuenda saldot ja dispatchi event
    const updateBalance = useCallback((newBalance: number) => {
        setTalCoins(newBalance);
        UserDataService.updateTalCoin(newBalance);
    }, []);

    // Laadi kasutaja TalCoin saldo
    useEffect(() => {
        const cachedBalance = UserDataService.getTalCoin();
        setTalCoins(cachedBalance);

        const handleDataUpdate = (e: Event) => {
            // Block external balance updates during spinning animation
            if (isSpinningAnimationRef.current) return;

            const customEvent = e as CustomEvent;
            const userData = customEvent.detail;
            setTalCoins(userData.talcoin.amount);
        };

        window.addEventListener('user-data-update', handleDataUpdate);

        return () => {
            window.removeEventListener('user-data-update', handleDataUpdate);
        };
    }, []);

    // Näita result overlay't (grow in & shrink out animatsiooniga)
    const showResultMessage = useCallback((msg: string) => {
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
    }, []);

    // Keeruta ratast ja mängi API kaudu
    const spinWheel = useCallback(async () => {
        if (spinning) return;

        if (!selectedNumber && !selectedColor) return;

        if (bet > talCoins) {
            setMessage("❌ Ebapiisav saldo!");
            return;
        }

        try {
            // 1. Alusta keerutamist
            setSpinning(true);
            isSpinningAnimationRef.current = true; // Block external balance updates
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
                // Allow external balance updates again
                isSpinningAnimationRef.current = false;

                // Uuenda saldot PÄRAST animatsiooni
                updateBalance(response.newBalance);

                // Näita result overlay't animatsiooniga
                showResultMessage(response.message);

                // Lõpeta keerutamine
                setSpinning(false);
            }, 4000);

        } catch (error: unknown) {
            console.error('Roulette play error:', error);
            isSpinningAnimationRef.current = false; // Allow updates on error
            setSpinning(false);

            if (error instanceof Error && error.message.includes('Insufficient')) {
                setMessage("❌ Ebapiisav saldo!");
            } else {
                setMessage("❌ Viga mängu mängimisel. Proovi uuesti.");
            }
        }
    }, [spinning, selectedNumber, selectedColor, bet, talCoins, updateBalance, showResultMessage]);

    // Käsitle numbri valimist
    const handleNumberClick = useCallback((num: number) => {
        if (spinning) return;
        setSelectedNumber(num);
        setSelectedColor(null);
        setMessage("");
    }, [spinning]);

    // Käsitle värvi valimist
    const handleColorClick = useCallback((c: string) => {
        if (spinning) return;
        setSelectedColor(c);
        setSelectedNumber(null);
        setMessage("");
    }, [spinning]);

    // Lülita auto-spin režiim sisse/välja
    const toggleAutoSpin = useCallback(() => {
        if (!selectedNumber && !selectedColor) {
            setMessage("⚠️ Vali number või värv enne Auto Spin'i kasutamist!");
            return;
        }

        if (!autoSpin && bet > talCoins) {
            setMessage("❌ Ebapiisav saldo Auto Spin'i jaoks!");
            return;
        }

        setAutoSpin((prev) => !prev);
    }, [selectedNumber, selectedColor, autoSpin, bet, talCoins]);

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
    }, [autoSpin, spinning, selectedNumber, selectedColor, talCoins, bet, spinWheel]);

    // Auto-spin button component (used in both layouts)
    const AutoSpinButton = ({ className = "" }: { className?: string }) => (
        <button
            onClick={toggleAutoSpin}
            disabled={!selectedNumber && !selectedColor}
            className={`rounded-xl border-2 px-6 py-2.5 text-base font-bold shadow-lg transition-all sm:px-8 sm:py-3 sm:text-lg ${autoSpin
                ? "border-red-500 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-500 hover:to-red-600"
                : "border-green-500 bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-500 hover:to-green-600 disabled:cursor-not-allowed disabled:border-gray-600 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500"
                } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''} ${className}`}
        >
            {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
        </button>
    );

    return (
        <>
            {/* Tulemuse overlay ekraani keskel */}
            <RouletteResultOverlay
                show={showResultOverlay}
                exiting={overlayExiting}
                message={message}
            />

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
                    <RouletteBalance talCoins={talCoins} />

                    {/* Panuste valikud */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-yellow-500/30 bg-black/40 p-6 shadow-2xl backdrop-blur-md">
                        <h3 className="mb-4 text-center text-lg font-bold text-yellow-400">Vali Panus</h3>
                        <div className="flex-1">
                            <RouletteBetSelector
                                betOptions={betOptions}
                                selectedBet={bet}
                                onBetSelect={setBet}
                                disabled={spinning}
                                variant="desktop"
                            />
                        </div>
                    </div>

                    {/* Panuse info */}
                    <RouletteBetInfo
                        bet={bet}
                        selectedNumber={selectedNumber}
                        selectedColor={selectedColor}
                        variant="desktop"
                    />
                </div>

                {/* KESKMINE VEERG: Ruleti ratas */}
                <div className="flex h-full flex-col items-center gap-6">
                    <div className="flex w-full flex-1 items-center justify-center rounded-3xl border border-yellow-500/30 bg-black/40 p-8 shadow-2xl backdrop-blur-md">
                        <RouletteWheel
                            spinning={spinning}
                            result={result}
                            onSpin={spinWheel}
                            onOpenGuide={onOpenGuide}
                        />
                    </div>

                    {/* Auto Spin nupp */}
                    <AutoSpinButton className="w-full" />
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
                <div className="mb-4">
                    <RouletteBalance talCoins={talCoins} variant="compact" />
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
                                onOpenGuide={onOpenGuide}
                            />
                        </div>

                        {/* Auto Spin nupp */}
                        <AutoSpinButton className="w-full max-w-xs" />
                    </div>

                    {/* Panustamise valikud */}
                    <div className="order-2 flex w-full flex-col items-center gap-4 sm:gap-6">
                        {/* Panuse valik */}
                        <div className={`w-full max-w-md rounded-2xl border border-yellow-500/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:p-6 ${spinning ? 'pointer-events-none opacity-50' : ''}`}>
                            <h3 className="mb-3 text-center text-base font-bold text-yellow-400 sm:mb-4 sm:text-lg">Vali Panus</h3>
                            <RouletteBetSelector
                                betOptions={betOptions}
                                selectedBet={bet}
                                onBetSelect={setBet}
                                disabled={spinning}
                                variant="mobile"
                            />

                            {/* Panuse info */}
                            <RouletteBetInfo
                                bet={bet}
                                selectedNumber={selectedNumber}
                                selectedColor={selectedColor}
                                variant="mobile"
                            />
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
        </>
    );
}
