import { useState } from "react";

export default function SlotMachine() {
    const symbols = ["🍒", "🍋", "🍉", "⭐", "💎", "7️⃣"];
    const [reels, setReels] = useState(["❔", "❔", "❔", "❔", "❔"]);
    const [spinning, setSpinning] = useState(false);
    const [message, setMessage] = useState("");

    const spin = () => {
        if (spinning) return;
        setSpinning(true);
        setMessage("");

        let spinCount = 0;
        const spinInterval = setInterval(() => {
            setReels([
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
                symbols[Math.floor(Math.random() * symbols.length)],
            ]);
            spinCount++;
            if (spinCount > 15) {
                clearInterval(spinInterval);
                finalizeSpin();
            }
        }, 100);
    };

    const finalizeSpin = () => {
        const final = [
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
            symbols[Math.floor(Math.random() * symbols.length)],
        ];
        setReels(final);
        setSpinning(false);

        const allSame = final.every((s) => s === final[0]);

        if (allSame) {
            setMessage(`🎉 JACKPOT! Kõik viis sümbolit sobisid! (${final.join(" ")})`);
        } else {
            setMessage("Kahjuks ei võitnud, proovi uuesti!");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] relative">
            {/* Slotimasina korpus */}
            <div className="relative bg-gray-900 border-[6px] border-yellow-400 rounded-[2rem] p-6 shadow-[0_0_30px_rgba(255,235,0,0.4)] w-[850px]">

                {/* Rullikud 5 tk */}
                <div className="flex justify-center gap-4 bg-black/80 rounded-xl p-6 w-full h-[180px] items-center text-6xl font-bold text-yellow-300 shadow-inner">
                    {reels.map((symbol, i) => (
                        <div
                            key={i}
                            className="w-[110px] h-[110px] flex items-center justify-center bg-gray-800 rounded-2xl border-2 border-yellow-500"
                        >
                            {symbol}
                        </div>
                    ))}
                </div>

                {/* Kang */}
                <div className="absolute top-0 right-0 flex flex-col items-center h-full justify-start">
                    {/* Vars */}
                    <div className="w-3 bg-red-700 rounded-full border border-yellow-500 h-[120px] relative">
                        {/* Kangiots */}
                        <button
                            onClick={spin}
                            disabled={spinning}
                            className={`absolute w-12 h-12 rounded-full bg-yellow-400 border-4 border-red-700 shadow-md top-[-15px] transition-transform duration-200 ${
                                spinning ? "translate-y-[80px]" : "hover:scale-110"
                            }`}
                            title="Tõmba kangi!"
                        />
                    </div>
                </div>
            </div>

            {/* Tulemus */}
            <div className="text-center mt-6">
                <p
                    className={`text-2xl font-bold ${
                        message.includes("JACKPOT") ? "text-yellow-400" : "text-gray-300"
                    }`}
                >
                    {message}
                </p>
            </div>
        </div>
    );
}
