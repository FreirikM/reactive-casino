import { useState } from "react";

const ROULETTE_ORDER = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27,
    13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33,
    1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12,
    35, 3, 26
];

const getColor = (num: number) => {
    if (num === 0) return "bg-green-600";
    const red = [
        32, 19, 21, 25, 34, 27, 36, 30,
        23, 5, 16, 1, 14, 9, 18, 7,
        12, 3
    ];
    return red.includes(num) ? "bg-red-600" : "bg-black";
};

export default function RouletteWheel() {
    const [angle, setAngle] = useState(0);
    const [spinning, setSpinning] = useState(false);
    const [winner, setWinner] = useState<number | null>(null);

    const anglePerSlice = 360 / ROULETTE_ORDER.length;
    const rotationOffset = anglePerSlice / 2;

    const onSpin = () => {
        if (spinning) return;

        setSpinning(true);
        const spinAmount = 2000 + Math.random() * 5000;
        const finalAngle = angle + spinAmount;

        setAngle(finalAngle);

        setTimeout(() => {
            // NORMALISEERITUD NURK
            const normalized = (360 - (finalAngle % 360)) % 360;

            // LEIA SEKTORI INDEKS
            const index = Math.floor(normalized / anglePerSlice);
            const winNum = ROULETTE_ORDER[index];

            setWinner(winNum);
            setSpinning(false);
        }, 4000);
    };

    return (
        <div className="flex flex-col items-center mt-10">
            <div className="relative w-[380px] h-[380px] rounded-full border-[6px] border-yellow-400 shadow-[0_0_40px_rgba(255,215,0,0.7)] overflow-hidden">

                {/* RING MIS PÖÖRLEB */}
                <div
                    className="absolute inset-0 transition-transform duration-[4000ms] ease-out"
                    style={{ transform: `rotate(${angle}deg)` }}
                >
                    {ROULETTE_ORDER.map((num, i) => {
                        const rotation = i * anglePerSlice + rotationOffset;
                        const isWinner = winner === num;

                        return (
                            <div
                                key={i}
                                className="absolute top-1/2 left-1/2"
                                style={{
                                    width: "190px",
                                    height: "190px",
                                    transform: `rotate(${rotation}deg)`,
                                    transformOrigin: "0% 0%"
                                }}
                            >
                                <div
                                    className={`${getColor(num)} ${isWinner ? "ring-4 ring-yellow-300" : ""} absolute`}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        clipPath: "polygon(0 0, 100% 50%, 0 100%)"
                                    }}
                                >
                                    <span
                                        className={`absolute text-sm font-bold ${
                                            isWinner ? "text-yellow-300 scale-125" : "text-white"
                                        }`}
                                        style={{
                                            left: "75%",
                                            top: "50%",
                                            transform: `translate(-50%, -50%) rotate(${-rotation}deg)`
                                        }}
                                    >
                                        {num}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* POINTER */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0
                    border-l-[12px] border-r-[12px] border-b-[18px]
                    border-transparent border-b-yellow-300"
                />

                {/* CENTER ICON */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-5xl font-bold drop-shadow-xl">
                        {winner ?? "?"}
                    </div>
                </div>
            </div>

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
