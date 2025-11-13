interface ColorSelectorProps {
    colors: string[];
    selectedColor: string | null;
    onColorSelect: (color: string) => void;
}

export default function ColorSelector({
                                          colors,
                                          selectedColor,
                                          onColorSelect,
                                      }: ColorSelectorProps) {
    return (
        <div className="flex gap-2 mb-2 justify-center md:justify-start">
            {colors.map((c) => (
                <button
                    key={c}
                    onClick={() => onColorSelect(c)}
                    className={`px-6 py-2 rounded-xl font-bold border-2 transition-all ${
                        selectedColor === c
                            ? "border-yellow-400 scale-110"
                            : "border-gray-500 opacity-80 hover:scale-105"
                    } ${
                        c === "red"
                            ? "bg-red-600"
                            : c === "black"
                                ? "bg-black"
                                : "bg-green-700"
                    }`}
                >
                    {c.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
