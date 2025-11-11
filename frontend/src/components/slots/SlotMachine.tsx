import { useState, useEffect, useRef } from "react";

export default function SlotMachine() {
    const symbols = ["🍒", "🍋", "🍉", "⭐", "💎", "7️⃣"];
    const [reels, setReels] = useState(["❔", "❔", "❔", "❔", "❔"]);
    const [spinning, setSpinning] = useState(false);
    const [message, setMessage] = useState("");
    const [winEffect, setWinEffect] = useState(false);
    const [bet, setBet] = useState<number | null>(null);
    const [talCoins, setTalCoins] = useState<number>(1000);
    const [autoSpin, setAutoSpin] = useState(false);
    const autoSpinRef = useRef<NodeJS.Timeout | null>(null);

    const spin = () => {
        if (spinning || bet === null) return;
        if (talCoins < bet) {
            setMessage("❌ Sul pole piisavalt TalCoine selle panuse jaoks!");
            setAutoSpin(false);
            return;
        }

        setTalCoins((prev) => prev - bet);
        setSpinning(true);
        setMessage("");
        setWinEffect(false);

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

        if (new Set(final).size === 1) {
            const winnings = bet! * 3;
            setTalCoins((prev) => prev + winnings);
            setMessage(`🎉 JACKPOT! Sa võitsid ${winnings} TalCoini!`);
            setWinEffect(true);
            setTimeout(() => setWinEffect(false), 2000);
        } else {
            setMessage("😞 Kahjuks ei võitnud, proovi uuesti!");
        }
    };

    const handleBet = (amount: number) => {
        setBet(amount);
        setMessage(`Panus seatud: ${amount} TalCoini`);
    };

    useEffect(() => {
        if (autoSpin) {
            if (!spinning && bet !== null && talCoins >= bet) {
                autoSpinRef.current = setTimeout(() => {
                    spin();
                }, 1500);
            } else if (talCoins < (bet ?? 0)) {
                setMessage("💸 Raha otsas, Auto Spin peatatud!");
                setAutoSpin(false);
            }
        } else if (autoSpinRef.current) {
            clearTimeout(autoSpinRef.current);
        }

        return () => {
            if (autoSpinRef.current) clearTimeout(autoSpinRef.current);
        };
    }, [autoSpin, spinning, talCoins, bet]);

    const toggleAutoSpin = () => {
        if (bet === null) {
            setMessage("⚠️ Vali esmalt panus, enne kui alustad Auto Spinni!");
            return;
        }
        setAutoSpin((prev) => !prev);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] relative">
            {/* LED raam */}
            <div
                className={`relative border-[6px] rounded-[2rem] p-6 w-[700px] shadow-[0_0_30px_rgba(255,235,0,0.4)] ${
                    winEffect
                        ? "border-yellow-400 animate-pulse"
                        : "border-yellow-600"
                }`}
                style={{
                    boxShadow: winEffect
                        ? "0 0 40px rgba(255,235,0,0.9), 0 0 80px rgba(255,235,0,0.7)"
                        : "0 0 30px rgba(255,235,0,0.4)",
                    transition: "box-shadow 0.3s ease-in-out",
                }}
            >
                {/* Rullikud */}
                <div className="flex justify-center gap-4 bg-black/80 rounded-xl p-6 w-full h-[200px] items-center text-7xl font-bold text-yellow-300 shadow-inner">
                    {reels.map((symbol, i) => (
                        <div
                            key={i}
                            className="w-[100px] h-[100px] flex items-center justify-center bg-gray-800 rounded-2xl border-2 border-yellow-500"
                        >
                            {symbol}
                        </div>
                    ))}
                </div>

                {/* Kangi osa */}
                <div className="absolute top-0 right-[-60px] flex flex-col items-center h-full justify-start">
                    <div className="w-3 bg-red-700 rounded-full border border-yellow-500 h-[140px] relative">
                        <button
                            onClick={spin}
                            disabled={spinning}
                            className={`absolute w-12 h-12 rounded-full bg-yellow-400 border-4 border-red-700 shadow-md top-[-15px] transition-transform duration-200 ${
                                spinning
                                    ? "translate-y-[90px]"
                                    : "hover:scale-110"
                            }`}
                            title="Tõmba kangi!"
                        />
                    </div>
                </div>
            </div>

            {/* Panuse valik */}
            <div className="flex flex-wrap justify-center gap-3 mt-8">
                {[5, 10, 20, 50, 100, 1000].map((amount) => (
                    <button
                        key={amount}
                        onClick={() => handleBet(amount)}
                        className={`px-4 py-2 rounded-lg border-2 text-lg font-semibold transition-all ${
                            bet === amount
                                ? "bg-yellow-400 text-black border-yellow-500"
                                : "bg-black/50 text-yellow-400 border-yellow-500 hover:bg-yellow-400 hover:text-black"
                        }`}
                    >
                        {amount}
                    </button>
                ))}
            </div>

            {/* TalCoin saldo */}
            <div className="mt-4 text-lg font-bold text-yellow-300">
                 TalCoins: {talCoins}
            </div>

            {/* Auto Spin nupud */}
            <div className="mt-4 flex gap-4">
                <button
                    onClick={toggleAutoSpin}
                    className={`px-6 py-2 rounded-lg font-bold border-2 transition-all ${
                        autoSpin
                            ? "bg-red-600 text-white border-red-400 hover:bg-red-700"
                            : "bg-green-600 text-white border-green-400 hover:bg-green-700"
                    }`}
                >
                    {autoSpin ? "⏹ Peata Auto Spin" : "🔁 Käivita Auto Spin"}
                </button>
            </div>

            {/* Tulemus */}
            <div className="text-center mt-4">
                <p
                    className={`text-2xl font-bold transition-all duration-500 ${
                        message.includes("JACKPOT")
                            ? "text-yellow-400 animate-bounce"
                            : "text-gray-300"
                    }`}
                >
                    {message}
                </p>
            </div>

            {/* Hurraa efekt */}
            {winEffect && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-6xl animate-ping text-yellow-400 font-bold drop-shadow-[0_0_15px_rgba(255,235,0,0.9)]">
                        HURRAA! 🎊
                    </div>
                </div>
            )}
        </div>
    );
}
