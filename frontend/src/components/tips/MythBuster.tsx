import { useState } from "react";
import { FaQuestionCircle, FaLightbulb } from "react-icons/fa";

interface MythCardProps {
    question: string;
    truth: string;
}

function MythCard({ question, truth }: MythCardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div
            className="group relative h-64 w-full cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
            onMouseEnter={() => setIsFlipped(true)}
            onMouseLeave={() => setIsFlipped(false)}
            style={{ perspective: "1000px" }} // 1. Define perspective on wrapper
        >
            <div
                className="relative h-full w-full transition-all duration-500"
                style={{
                    transformStyle: "preserve-3d", // 2. Enable 3D space
                    transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)", // 3. Rotate container
                }}
            >
                {/* Front Side (Question) */}
                <div
                    className="absolute inset-0 h-full w-full bg-black/60 backdrop-blur-md border border-red-500/30 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-lg transition-colors"
                    style={{ backfaceVisibility: "hidden" }} // 4. Hide backface
                >
                    <FaQuestionCircle className="text-4xl text-red-400 mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Kas see on tõsi?</h3>
                    <p className="text-gray-300 font-medium text-lg">"{question}"</p>
                    <p className="text-xs text-gray-500 mt-4 absolute bottom-4">(Kliki või hõlju, et näha tõde)</p>
                </div>

                {/* Back Side (Truth) */}
                <div
                    className="absolute inset-0 h-full w-full bg-black/80 backdrop-blur-md border border-green-500/30 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-xl transition-colors"
                    style={{
                        backfaceVisibility: "hidden", // 4. Hide backface
                        transform: "rotateY(180deg)", // 5. Pre-rotate back side
                    }}
                >
                    <FaLightbulb className="text-4xl text-green-400 mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Tegelikult...</h3>
                    <p className="text-gray-200">{truth}</p>
                </div>
            </div>
        </div>
    );
}

export default function MythBuster() {
    const myths = [
        {
            question: "Kas slotimasin läheb 'kuumaks' ja hakkab varsti võitu andma?",
            truth: "Ei. Iga keerutus on täiesti sõltumatu (RNG). Eelnevad kaotused ei suurenda võiduvõimalust."
        },
        {
            question: "Kui ruletis tuli 5x punane, kas nüüd peab tulema must?",
            truth: "Ei. See on 'Gambler's Fallacy'. Tõenäosus on igal keerutusel täpselt sama (alla 50% nulli tõttu)."
        },
        {
            question: "Kas kasiinod saavad nuppu vajutades mänge mõjutada?",
            truth: "Litsentseeritud kasiinodes mitte. Mänge kontrollivad kolmandad osapooled ja RNG töötab pidevalt taustal."
        },
        {
            question: "Kas panustamissüsteem (nt Martingale) garanteerib võidu?",
            truth: "Ei. Maja eelis on matemaatiliselt sisse ehitatud. Ükski süsteem ei saa seda pikas perspektiivis ületada."
        }
    ];

    return (
        <div className="mb-16">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-[#FFEB00] mb-3">Müüt vs Reaalsus</h2>
                <p className="text-gray-300">Testi oma teadmisi levinud hasartmängumüütide kohta.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {myths.map((item, index) => (
                    <MythCard key={index} question={item.question} truth={item.truth} />
                ))}
            </div>
        </div>
    );
}
