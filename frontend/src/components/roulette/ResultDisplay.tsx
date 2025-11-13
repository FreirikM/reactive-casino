type Sector = { number: number; color: string };

interface ResultDisplayProps {
    result: Sector | null;
    selectedNumber: number | null;
    selectedColor: string | null;
}

export default function ResultDisplay({
                                          result,
                                          selectedNumber,
                                          selectedColor,
                                      }: ResultDisplayProps) {
    if (!result) return null;

    const isWin =
        (selectedNumber !== null && selectedNumber === result.number) ||
        (selectedColor && selectedColor === result.color);

    return (
        <div className="mt-6 text-center">
            <p className="text-lg">
                Tulemuseks:{" "}
                <span className="font-bold text-yellow-400">
                    {result.number} ({result.color.toUpperCase()})
                </span>
            </p>
            <p
                className={`mt-2 text-2xl font-bold ${
                    isWin ? "text-green-400" : "text-red-400"
                }`}
            >
                {isWin ? "🎉 Võit!" : "😞 Kahjuks seekord ei võitnud!"}
            </p>
        </div>
    );
}
