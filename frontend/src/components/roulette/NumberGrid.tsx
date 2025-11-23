/**
 * Number Grid Component
 * 
 * Pure UI component - kuvab kõik numbrid 0-36 ruletilaual.
 * Mängu loogika on backendis, see komponent on ainult valikuks.
 */

type Sector = { number: number; color: string };

interface NumberGridProps {
    wheel: Sector[];
    selectedNumber: number | null;
    onNumberSelect: (num: number) => void;
}

export default function NumberGrid({
                                       wheel,
                                       selectedNumber,
                                       onNumberSelect,
                                   }: NumberGridProps) {
    return (
        <div className="grid grid-cols-6 gap-0 w-full max-w-sm mx-auto">
            {wheel.map((sector) => (
                <button
                    key={sector.number}
                    onClick={() => onNumberSelect(sector.number)}
                    className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-white font-bold border border-gray-600 transition-transform text-sm sm:text-base ${
                        selectedNumber === sector.number
                            ? "bg-yellow-400 text-black scale-105"
                            : sector.color === "red"
                                ? "bg-red-600 hover:bg-red-500"
                                : sector.color === "black"
                                    ? "bg-black hover:bg-gray-800"
                                    : "bg-green-700 hover:bg-green-600"
                    }`}
                >
                    {sector.number}
                </button>
            ))}
        </div>
    );
}
