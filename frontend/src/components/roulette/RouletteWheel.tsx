import { useEffect, useState } from "react";

interface RouletteWheelProps {
    spinning: boolean;
    result: { number: number; color: string } | null;
    onSpin: () => void;
}

export default function RouletteWheel({ spinning, result }: RouletteWheelProps) {
    const [rotation, setRotation] = useState(0);

    useEffect(() => {
        if (spinning) {
            const randomSpin = Math.floor(Math.random() * 360) + 1800; // 5+ ringi
            setRotation((prev) => prev + randomSpin);
        }
    }, [spinning]);

    return (
        <div className="relative flex flex-col items-center">
            <div className="relative w-80 h-80 rounded-full flex items-center justify-center border-[10px] border-yellow-500 shadow-[0_0_40px_rgba(255,235,0,0.6)]">

                <div className="absolute inset-0 rounded-full border-[3px] border-yellow-300 animate-[pulse_1.5s_ease-in-out_infinite] opacity-70"></div>

                {/* Ratas ise */}
                <div
                    className={`w-64 h-64 rounded-full flex items-center justify-center text-4xl font-bold transition-transform duration-[3s] ease-out`}
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        background: result
                            ? result.color === "red"
                                ? "radial-gradient(circle, #ff0000 40%, #660000 90%)"
                                : result.color === "black"
                                    ? "radial-gradient(circle, #000 40%, #222 90%)"
                                    : "radial-gradient(circle, #00cc66 40%, #004422 90%)"
                            : "radial-gradient(circle, #333 40%, #111 90%)",
                    }}
                >
                    🎯
                </div>

                <div className="absolute top-[-16px] w-0 h-0 border-l-[12px] border-r-[12px] border-b-[20px] border-l-transparent border-r-transparent border-b-yellow-400"></div>
            </div>

            {result && !spinning && (
                <p className="mt-4 text-lg text-center text-yellow-300 font-semibold animate-[fadeIn_1s_ease-in-out]">
                    Tulemus: {result.number} ({result.color.toUpperCase()})
                </p>
            )}
        </div>
    );
}
