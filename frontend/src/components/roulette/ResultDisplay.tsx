/**
 * Result Display Component - Simplified
 * 
 * Kuvab ainult tulemuse numbri ja värvi.
 * Võit/kaotus info tuleb nüüd backendist ja kuvatakse eraldi message sektsioonis.
 */

type Sector = { number: number; color: string };

interface ResultDisplayProps {
    result: Sector | null;
}

export default function ResultDisplay({ result }: ResultDisplayProps) {
    if (!result) return null;

    return (
        <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-black/60 backdrop-blur-md rounded-2xl border border-yellow-500/40 text-center shadow-2xl w-full max-w-md">
            <p className="text-xs sm:text-sm text-gray-400 mb-2">Viimane tulemus:</p>
            <div className="flex items-center justify-center gap-2 sm:gap-3">
                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-xl sm:text-2xl font-black border-2 sm:border-4 ${
                    result.color === 'red' ? 'bg-red-600 border-red-400' :
                    result.color === 'black' ? 'bg-black border-gray-500' :
                    'bg-green-700 border-green-400'
                }`}>
                    {result.number}
                </div>
                <div>
                    <p className="text-2xl sm:text-3xl font-black text-yellow-400">{result.number}</p>
                    <p className="text-xs sm:text-sm text-gray-300 uppercase">{result.color}</p>
                </div>
            </div>
        </div>
    );
}
