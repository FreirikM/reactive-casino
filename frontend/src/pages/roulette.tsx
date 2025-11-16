import { useState, useEffect, useRef } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import RouletteInfoButton from "@/components/roulette/RouletteInfoButton";

import ColorSelector from "@/components/roulette/ColorSelector";
import NumberGrid from "@/components/roulette/NumberGrid";
import RouletteWheel from "@/components/roulette/RouletteWheel";
import ResultDisplay from "@/components/roulette/ResultDisplay";

type Sector = { number: number; color: string };

export default function Rulett() {
    const [bet, setBet] = useState<number>(10);
    const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>("red");
    const [spinning, setSpinning] = useState(false);
    const [result, setResult] = useState<Sector | null>(null);

    const [autoSpin, setAutoSpin] = useState(false);
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null);

    const colors = ["red", "black", "green"];
    const betAmounts = [5, 10, 20, 50, 100, 1000];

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

    const spinWheel = () => {
        if (spinning) return;
        if (!selectedNumber && !selectedColor) return;

        setSpinning(true);
        setResult(null);

        setTimeout(() => {
            const randomSector =
                wheel[Math.floor(Math.random() * wheel.length)];
            setResult(randomSector);
            setSpinning(false);
        }, 3000);
    };

    const handleNumberClick = (num: number) => {
        setSelectedNumber(num);
        setSelectedColor(null);
    };

    const handleColorClick = (c: string) => {
        setSelectedColor(c);
        setSelectedNumber(null);
    };

    /** AUTO SPIN */
    const toggleAutoSpin = () => {
        if (!selectedNumber && !selectedColor) {
            alert("Vali number või värv enne Auto Spin'i kasutamist!");
            return;
        }

        setAutoSpin((prev) => !prev);
    };

    /** AUTO SPIN LOOP */
    useEffect(() => {
        if (autoSpin) {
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
    }, [autoSpin, spinning, selectedNumber, selectedColor]);

    return (
        <div className="relative min-h-screen text-white flex flex-col">
            <PageHeader />
            <RouletteInfoButton />

            <div
                className="absolute inset-0 bg-cover bg-center brightness-50"
                style={{
                    backgroundImage: "url(/images/Roulette.png)",
                    zIndex: -1,
                }}
            />

            <div className="relative z-10 flex flex-col items-center py-8 flex-1">
                <h1 className="text-5xl font-bold text-yellow-400 mb-8">
                    Roulette
                </h1>

                {/* Bet selection */}
                <div className="flex gap-3 flex-wrap justify-center mb-6">
                    {betAmounts.map((amount) => (
                        <button
                            key={amount}
                            onClick={() => setBet(amount)}
                            className={`px-4 py-2 rounded-lg border-2 font-semibold ${
                                bet === amount
                                    ? "bg-yellow-400 text-black border-yellow-500"
                                    : "bg-gray-800 text-white border-gray-600 hover:bg-yellow-500 hover:text-black"
                            }`}
                        >
                            {amount} 💰
                        </button>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
                    <div className="flex flex-col gap-4">
                        <ColorSelector
                            colors={colors}
                            selectedColor={selectedColor}
                            onColorSelect={handleColorClick}
                        />
                        <NumberGrid
                            wheel={wheel}
                            selectedNumber={selectedNumber}
                            onNumberSelect={handleNumberClick}
                        />
                    </div>

                    <div className="flex flex-col items-center">
                        <RouletteWheel
                            spinning={spinning}
                            result={result}
                            onSpin={spinWheel}
                        />

                        {/* AUTO SPIN BUTTON */}
                        <button
                            onClick={toggleAutoSpin}
                            className={`mt-6 px-6 py-3 rounded-lg font-bold border-2 transition-all ${
                                autoSpin
                                    ? "bg-red-600 border-red-400 text-white"
                                    : "bg-green-600 border-green-400 text-white"
                            }`}
                        >
                            {autoSpin
                                ? "⏹ Peata Auto Spin"
                                : "🔁 Auto Spin"}
                        </button>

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
