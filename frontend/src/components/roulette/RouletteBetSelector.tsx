/**
 * RouletteBetSelector - Bet amount selection grid
 * 
 * Reusable component for selecting bet amounts
 */

interface RouletteBetSelectorProps {
    betOptions: number[];
    selectedBet: number;
    onBetSelect: (amount: number) => void;
    disabled?: boolean;
    variant?: 'desktop' | 'mobile';
}

export default function RouletteBetSelector({
    betOptions,
    selectedBet,
    onBetSelect,
    disabled = false,
    variant = 'desktop'
}: RouletteBetSelectorProps) {
    const isMobile = variant === 'mobile';

    return (
        <div className={`grid gap-2 sm:gap-3 ${isMobile ? 'grid-cols-4' : 'grid-cols-2 content-start'}`}>
            {betOptions.map((amount) => (
                <button
                    key={amount}
                    onClick={() => onBetSelect(amount)}
                    disabled={disabled}
                    className={`rounded-lg border-2 px-2 py-2 font-bold transition-all ${isMobile ? 'text-xs sm:text-sm' : 'px-3 text-sm'
                        } ${selectedBet === amount
                            ? "border-yellow-600 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/50"
                            : "border-gray-700 bg-gray-900/80 text-white hover:scale-105 hover:border-yellow-500 hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        }`}
                >
                    {amount} 💰
                </button>
            ))}
        </div>
    );
}
