/**
 * RULETIMÄNG - Peamine lehekülg
 * 
 * Klassikaline Euroopa rulett 37 numbriga (0-36).
 * Mängijad saavad panustada:
 * - Värvidele (punane/must) - 2x võit
 * - Konkreetsetele numbritele (0-36) - 36x võit
 */

import { useState, useEffect, useRef } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import RouletteInfoButton from "@/components/roulette/RouletteInfoButton";

import ColorSelector from "@/components/roulette/ColorSelector";
import NumberGrid from "@/components/roulette/NumberGrid";
import RouletteWheel from "@/components/roulette/RouletteWheel";
import ResultDisplay from "@/components/roulette/ResultDisplay";

// Ruleti sektori tüüp (number + värv)
type Sector = { number: number; color: string };

export default function Rulett() {
    // === OLEKUD ===
    const [bet, setBet] = useState<number>(10); // Panuse summa
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null); // Valitud number
    const [selectedColor, setSelectedColor] = useState<string | null>("red"); // Valitud värv
    const [spinning, setSpinning] = useState(false); // Kas ratas pöörleb
    const [result, setResult] = useState<Sector | null>(null); // Mängu tulemus

    const [autoSpin, setAutoSpin] = useState(false); // Auto-spin režiim
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null); // Auto-spin taimeri viide

    // Saadaolevad värvid ja panuste suurused
    const colors = ["red", "black", "green"];
    const betAmounts = [5, 10, 20, 50, 100, 1000];

    // Euroopa ruleti numbrite paigutus (37 numbrit: 0-36)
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
     * Keeruta ratast ja loo juhuslik tulemus
     */
    const spinWheel = () => {
        // Kontrolli, kas ratas juba pöörleb
        if (spinning) return;
        
        // Kontrolli, kas valik on tehtud
        if (!selectedNumber && !selectedColor) return;

        // 1. Loo juhuslik tulemus ENNE keerutamise alustamist
        const randomSector = wheel[Math.floor(Math.random() * wheel.length)];
        setResult(randomSector);
        
        // 2. Alusta keerutamist (see käivitab animatsiooni)
        setSpinning(true);

        // 3. Peata keerutamine 4 sekundi pärast (peab vastama animatsiooni kestusele)
        setTimeout(() => {
            setSpinning(false);
        }, 4000);
    };

    /**
     * Käsitle numbri valimist
     */
    const handleNumberClick = (num: number) => {
        setSelectedNumber(num);
        setSelectedColor(null); // Tühista värvivalik
    };

    /**
     * Käsitle värvi valimist
     */
    const handleColorClick = (c: string) => {
        setSelectedColor(c);
        setSelectedNumber(null); // Tühista numbri valik
    };

    /**
     * Lülita auto-spin režiim sisse/välja
     */
    const toggleAutoSpin = () => {
        if (!selectedNumber && !selectedColor) {
            alert("Vali number või värv enne Auto Spin'i kasutamist!");
            return;
        }

        setAutoSpin((prev) => !prev);
    };

    /**
     * Auto-spin tsükkel - keerutab ratast automaatselt
     */
    useEffect(() => {
        if (autoSpin) {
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
    }, [autoSpin, spinning, selectedNumber, selectedColor]);

    return (
        <div className="relative min-h-screen text-white flex flex-col">
            <PageHeader />
            <RouletteInfoButton />

            {/* Taustakilht */}
            <div
                className="absolute inset-0 bg-cover bg-center brightness-[0.35]"
                style={{
                    backgroundImage: "url(/images/Roulette.png)",
                    zIndex: -1,
                }}
            />

            {/* Peamine sisu */}
            <div className="relative z-10 flex flex-col items-center py-8 px-4 flex-1">
                {/* Pealkiri */}
                <h1 className="text-6xl font-black mb-10">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]">
                        🎡 RULETT 🎰
                    </span>
                </h1>

                {/* Panuste valik */}
                <div className="mb-8 p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl">
                    <h3 className="text-lg font-bold text-yellow-400 mb-3 text-center">Vali Panus</h3>
                    <div className="flex gap-3 flex-wrap justify-center">
                        {betAmounts.map((amount) => (
                            <button
                                key={amount}
                                onClick={() => setBet(amount)}
                                className={`px-5 py-2.5 rounded-xl border-2 font-bold transition-all ${
                                    bet === amount
                                        ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black border-yellow-600 shadow-lg shadow-yellow-500/50 scale-110"
                                        : "bg-gray-900/80 text-white border-gray-700 hover:bg-yellow-500/20 hover:border-yellow-500 hover:scale-105"
                                }`}
                            >
                                {amount} 💰
                            </button>
                        ))}
                    </div>
                </div>

                {/* Põhipaigutus: Panustamine + Ratas */}
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start justify-center w-full max-w-7xl">
                    {/* VASAK POOL: Panustamise valikud */}
                    <div className="flex flex-col gap-6 items-center lg:items-start">
                        {/* Värvivalik */}
                        <div className="p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl">
                            <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Vali Värv</h3>
                            <ColorSelector
                                colors={colors}
                                selectedColor={selectedColor}
                                onColorSelect={handleColorClick}
                            />
                        </div>

                        {/* Numbrivalik */}
                        <div className="p-6 bg-black/40 backdrop-blur-md rounded-2xl border border-yellow-500/30 shadow-2xl">
                            <h3 className="text-lg font-bold text-yellow-400 mb-4 text-center">Või Vali Number</h3>
                            <NumberGrid
                                wheel={wheel}
                                selectedNumber={selectedNumber}
                                onNumberSelect={handleNumberClick}
                            />
                        </div>

                        {/* Panuse info */}
                        <div className="p-4 bg-black/60 backdrop-blur-md rounded-xl border border-yellow-500/40 w-full">
                            <div className="text-center">
                                <p className="text-sm text-gray-400 mb-1">Sinu panus:</p>
                                <p className="text-2xl font-bold text-yellow-400">{bet} 💰</p>
                                {selectedNumber !== null && (
                                    <p className="text-xs text-green-400 mt-2">
                                        ✓ Valitud: Number {selectedNumber} (võit: {bet * 36}x)
                                    </p>
                                )}
                                {selectedColor && selectedNumber === null && (
                                    <p className="text-xs text-green-400 mt-2">
                                        ✓ Valitud: {selectedColor.toUpperCase()} (võit: {bet * 2}x)
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* PAREM POOL: Ruletiratas + Tulemused */}
                    <div className="flex flex-col items-center gap-6">
                        {/* Ratas */}
                        <div className="p-8 bg-black/40 backdrop-blur-md rounded-3xl border border-yellow-500/30 shadow-2xl">
                            <RouletteWheel
                                spinning={spinning}
                                result={result}
                                onSpin={spinWheel}
                            />
                        </div>

                        {/* AUTO SPIN NUPP */}
                        <button
                            onClick={toggleAutoSpin}
                            disabled={!selectedNumber && !selectedColor}
                            className={`px-8 py-3 rounded-xl font-bold text-lg border-2 transition-all shadow-lg ${
                                autoSpin
                                    ? "bg-gradient-to-r from-red-600 to-red-700 border-red-500 text-white hover:from-red-500 hover:to-red-600"
                                    : "bg-gradient-to-r from-green-600 to-green-700 border-green-500 text-white hover:from-green-500 hover:to-green-600 disabled:from-gray-700 disabled:to-gray-800 disabled:border-gray-600 disabled:text-gray-500 disabled:cursor-not-allowed"
                            } ${autoSpin || (selectedNumber || selectedColor) ? 'hover:scale-105 active:scale-95' : ''}`}
                        >
                            {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Auto Spin"}
                        </button>

                        {/* Tulemuste kuvamine */}
                        <ResultDisplay
                            result={result}
                            selectedNumber={selectedNumber}
                            selectedColor={selectedColor}
                        />
                    </div>
                </div>
            </div>

            <BottomTicker />
        </div>
    );
}
