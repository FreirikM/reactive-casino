import { useState, useEffect } from "react";

const ROULETTE_ORDER = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23,
    10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const getColor = (num: number) => {
    if (num === 0) return "bg-green-600";
    const redNumbers = [
        32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3
    ];
    return redNumbers.includes(num) ? "bg-red-600" : "bg-black";
};

export default function RouletteWheel({
                                          spinning,
                                          result,
                                          onSpin
                                      }: {
    spinning: boolean;
    result: { number: number; color: string } | null;
    onSpin: () => void;
}) {
    const [angle, setAngle] = useState(0);

    useEffect(() => {
        if (spinning) {
            const spinAmount = 2000 + Math.random() * 5000;
            setAngle((prev) => prev + spinAmount);
        }
    }, [spinning]);

    const anglePerSlice = 360 / ROULETTE_ORDER.length;

    return (
        <div className="flex flex-col items-center mt-10">
            <div className="relative w-[380px] h-[380px] rounded-full border-[6px] border-yellow-400 shadow-[0_0_40px_rgba(255,215,0,0.7)] overflow-hidden">

                {/* Wheel */}
                <div
                    className="absolute inset-0 transition-transform duration-[4000ms] ease-out"
                    style={{ transform: `rotate(${angle}deg)` }}
                >
                    {ROULETTE_ORDER.map((num, i) => {
                        const startAngle = i * anglePerSlice;

                        // CHECK IF THIS NUMBER IS THE WINNER
                        const isWinner = result?.number === num;

                        return (
                            <div
                                key={i}
                                className="absolute top-1/2 left-1/2 origin-top-left w-[200%] h-[200%]"
                                style={{ transform: `rotate(${startAngle}deg)` }}
                            >
                                <div
                                    className={`${getColor(num)} absolute w-[50%] h-[50%] origin-bottom-right
                                        ${isWinner ? "winner-glow ring-4 ring-yellow-400" : ""}`}
                                    style={{
                                        clipPath: "polygon(100% 100%, 0 60%, 0 40%)",
                                    }}
                                >
                                    <span
                                        className={`absolute text-xs ${
                                            isWinner
                                                ? "text-yellow-300 font-bold drop-shadow-lg scale-125"
                                                : "text-white"
                                        }`}
                                        style={{
                                            top: "45%",
                                            left: "10%",
                                            transform: "rotate(90deg)"
                                        }}
                                    >
                                        {num}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Pointer */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0
                    border-l-[12px] border-r-[12px] border-b-[18px] border-transparent border-b-yellow-300">
                </div>

                {/* Center ? */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-6xl font-bold drop-shadow-xl animate-spin-slow">?</div>
                </div>
            </div>

            {/* Spin Button */}
            <button
                onClick={onSpin}
                disabled={spinning}
                className="mt-6 px-6 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 rounded-lg text-black font-bold"
            >
                SPIN
            </button>
        </div>
    );
}
