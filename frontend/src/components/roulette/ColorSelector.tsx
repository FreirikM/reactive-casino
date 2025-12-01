/**
 * Color Selector Component
 */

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
    
    /**
     * Tõlgi inglise värvinimed eesti keelde
     */
    const getEstonianColorName = (color: string): string => {
        const translations: { [key: string]: string } = {
            'red': 'PUNANE',
            'black': 'MUST',
            'green': 'NULL (0)'
        };
        return translations[color] || color.toUpperCase();
    };
    
    return (
        <div className="flex gap-2 sm:gap-3 mb-2 justify-center flex-wrap">
            {colors.map((c) => (
                <button
                    key={c}
                    onClick={() => onColorSelect(c)}
                    className={`px-4 sm:px-6 py-2 rounded-xl font-bold border-2 transition-all text-sm sm:text-base ${
                        selectedColor === c
                            ? "border-yellow-400 scale-110 shadow-lg"
                            : "border-gray-500 opacity-80 hover:scale-105 hover:opacity-100"
                    } ${
                        c === "red"
                            ? "bg-red-600 hover:bg-red-500"
                            : c === "black"
                                ? "bg-black hover:bg-gray-800"
                                : "bg-green-700 hover:bg-green-600"
                    }`}
                >
                    {getEstonianColorName(c)}
                </button>
            ))}
        </div>
    );
}