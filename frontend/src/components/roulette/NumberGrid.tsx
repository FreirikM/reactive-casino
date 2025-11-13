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
        <div className="grid grid-cols-6 gap-0">
            {wheel.map((sector) => (
                <button
                    key={sector.number}
                    onClick={() => onNumberSelect(sector.number)}
                    className={`w-12 h-12 flex items-center justify-center text-white font-bold border border-gray-600 transition-transform ${
                        selectedNumber === sector.number
                            ? "bg-yellow-400 text-black scale-105"
                            : sector.color === "red"
                                ? "bg-red-600"
                                : sector.color === "black"
                                    ? "bg-black"
                                    : "bg-green-700"
                    }`}
                >
                    {sector.number}
                </button>
            ))}
        </div>
    );
}
