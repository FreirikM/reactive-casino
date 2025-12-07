/**
 * RouletteResultOverlay - Animated result display component
 * 
 * Shows win/loss message with grow-in/shrink-out animations
 */

interface RouletteResultOverlayProps {
    show: boolean;
    exiting: boolean;
    message: string;
}

export default function RouletteResultOverlay({ show, exiting, message }: RouletteResultOverlayProps) {
    if (!show) return null;

    const isWin = message.includes('🎉') || message.includes('VÕIT');
    const isLoss = message.includes('❌') || message.includes('Kaotus');

    return (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
            <div
                className={`
                    absolute left-1/2 top-1/2 rounded-2xl border-4 px-8 py-6 shadow-2xl backdrop-blur-xl
                    ${exiting ? 'result-overlay-exit' : 'result-overlay-enter'}
                    ${isWin
                        ? 'border-green-400 bg-green-500/30'
                        : isLoss
                            ? 'border-red-400 bg-red-500/30'
                            : 'border-blue-400 bg-blue-500/30'
                    }
                `}
            >
                <p className="text-center text-2xl font-black text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)] md:text-4xl">
                    {message}
                </p>
            </div>
        </div>
    );
}
