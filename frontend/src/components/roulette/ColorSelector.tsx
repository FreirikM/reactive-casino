/**
 * Värvi valik component ruleti jaoks.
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
        <div className="flex gap-2 sm:gap-3 justify-center flex-wrap lg:flex-nowrap w-full">
            {colors.map((c) => (
                <button
                    key={c}
                    onClick={() => onColorSelect(c)}
                    className={`
                        flex items-center justify-center
                        px-3 sm:px-4 lg:px-6 
                        py-3 sm:py-4 lg:py-3 
                        rounded-xl 
                        font-bold 
                        border-2 
                        transition-all 
                        text-xs sm:text-sm lg:text-base
                        flex-1 
                        min-w-[90px] sm:min-w-[110px] lg:min-w-0
                        whitespace-nowrap
                        ${selectedColor === c
                            ? "border-yellow-400 scale-105 lg:scale-110 shadow-lg shadow-yellow-500/50"
                            : "border-gray-500 opacity-80 hover:scale-105 hover:opacity-100"
                        } 
                        ${c === "red"
                            ? "bg-red-600 hover:bg-red-500 text-white"
                            : c === "black"
                                ? "bg-black hover:bg-gray-800 text-white"
                                : "bg-green-700 hover:bg-green-600 text-white"
                        }
                    `}
                >
                    {getEstonianColorName(c)}
                </button>
            ))}
        </div>
    );
}