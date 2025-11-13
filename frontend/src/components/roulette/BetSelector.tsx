interface BetSelectorProps {
    bet: number;
    setBet: (amount: number) => void;
    betAmounts: number[];
}

export default function BetSelector({ bet, setBet, betAmounts }: BetSelectorProps) {
    return (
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
    );
}
