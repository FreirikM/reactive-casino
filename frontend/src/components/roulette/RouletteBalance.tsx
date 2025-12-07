/**
 * RouletteBalance - Balance and bet info display
 * 
 * Shows current balance and selected bet/number/color
 */

interface RouletteBalanceProps {
    talCoins: number;
    variant?: 'compact' | 'full';
}

export default function RouletteBalance({
    talCoins,
    variant = 'full'
}: RouletteBalanceProps) {
    const isCompact = variant === 'compact';

    if (isCompact) {
        // Mobile compact version - balance only
        return (
            <div className="w-full max-w-xs rounded-xl border border-yellow-500/40 bg-black/60 p-3 shadow-xl backdrop-blur-md sm:w-auto sm:max-w-none sm:p-4">
                <div className="text-center">
                    <p className="mb-1 text-xs text-gray-400 sm:text-sm">Sinu saldo:</p>
                    <p className="text-2xl font-black text-yellow-400 sm:text-3xl">{talCoins} 💰</p>
                </div>
            </div>
        );
    }

    // Desktop full version - balance + bet info
    return (
        <div className="rounded-xl border border-yellow-500/40 bg-black/60 p-6 shadow-xl backdrop-blur-md">
            <div className="text-center">
                <p className="mb-1 text-sm text-gray-400">Sinu saldo:</p>
                <p className="text-3xl font-black text-yellow-400">{talCoins} 💰</p>
            </div>
        </div>
    );
}

/**
 * RouletteBetInfo - Shows current bet and selection info
 */
interface RouletteBetInfoProps {
    bet: number;
    selectedNumber: number | null;
    selectedColor: string | null;
    variant?: 'desktop' | 'mobile';
}

export function RouletteBetInfo({ bet, selectedNumber, selectedColor, variant = 'desktop' }: RouletteBetInfoProps) {
    const isMobile = variant === 'mobile';

    return (
        <div className={`rounded-xl border border-yellow-500/40 bg-black/60 backdrop-blur-md ${isMobile ? 'mt-4 p-3' : 'p-4'}`}>
            <div className="text-center">
                <p className={`mb-1 text-gray-400 ${isMobile ? 'text-xs' : 'text-sm'}`}>Sinu panus:</p>
                <p className={`font-bold text-yellow-400 ${isMobile ? 'text-xl' : 'text-2xl'}`}>{bet} 💰</p>
                {selectedNumber !== null && (
                    <p className="mt-2 text-xs text-green-400">
                        ✓ {isMobile ? '' : 'Valitud: '}Number {selectedNumber}
                    </p>
                )}
                {selectedColor && selectedNumber === null && (
                    <p className="mt-2 text-xs text-green-400">
                        ✓ {isMobile ? '' : 'Valitud: '}Värv {selectedColor.toUpperCase()}
                    </p>
                )}
            </div>
        </div>
    );
}
