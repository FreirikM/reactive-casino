import { useState } from "react";

export default function InteractiveBlackjackChart() {
    const [selectedHand, setSelectedHand] = useState<string | null>(null);

    // Simple strategy guide
    const getAdvice = (playerSum: number, dealerCard: number) => {
        if (playerSum >= 17) return { action: "S", color: "bg-red-500/20 text-red-400 border border-red-500/50", full: "Stand (Jää)" };
        if (playerSum <= 11) return { action: "H", color: "bg-green-500/20 text-green-400 border border-green-500/50", full: "Hit (Võta)" };
        if (playerSum === 12 && dealerCard >= 4 && dealerCard <= 6) return { action: "S", color: "bg-red-500/20 text-red-400 border border-red-500/50", full: "Stand (Jää)" };
        if (playerSum >= 13 && playerSum <= 16 && dealerCard >= 2 && dealerCard <= 6) return { action: "S", color: "bg-red-500/20 text-red-400 border border-red-500/50", full: "Stand (Jää)" };
        return { action: "H", color: "bg-green-500/20 text-green-400 border border-green-500/50", full: "Hit (Võta)" };
    };

    const playerHands = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9];
    const dealerCards = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // 11 is Ace

    return (
        <div className="bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-xl h-full flex flex-col">
            <h3 className="text-xl font-bold text-[#FFEB00] mb-4 flex items-center gap-2">
                🃏 Interaktiivne Blackjacki Strateegia
            </h3>
            
            <p className="text-sm text-gray-300 mb-4 flex-grow">
                Liigu hiirega ruudustikule, et näha parimat käiku.
                See tabel põhineb matemaatilisel tõenäosusel (Basic Strategy).
            </p>

            {/* Legend */}
            <div className="flex gap-4 mb-4 text-xs font-bold">
                <div className="flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center rounded bg-green-500/20 text-green-400 border border-green-500/50">H</span>
                    <span className="text-gray-300">= Hit (Võta)</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-6 h-6 flex items-center justify-center rounded bg-red-500/20 text-red-400 border border-red-500/50">S</span>
                    <span className="text-gray-300">= Stand (Jää)</span>
                </div>
            </div>

            <div className="overflow-x-auto">
                <div className="min-w-[300px]">
                    {/* Header Row (Dealer Cards) */}
                    <div className="flex mb-1">
                        <div className="w-12 text-[10px] text-gray-500 flex items-center justify-center font-bold uppercase tracking-tighter leading-none">
                            Sinu <br/> vs <br/> Diiler
                        </div>
                        {dealerCards.map((dc) => (
                            <div key={dc} className="flex-1 text-center font-bold text-gray-300 bg-gray-800/50 py-1 mx-px rounded text-sm border border-white/10">
                                {dc === 11 ? "A" : dc}
                            </div>
                        ))}
                    </div>

                    {/* Grid Rows */}
                    {playerHands.map((playerSum) => (
                        <div key={playerSum} className="flex mb-1">
                            <div className="w-12 font-bold text-[#FFEB00] flex items-center justify-center bg-black/40 rounded mr-1 text-sm border border-[#FFEB00]/20">
                                {playerSum}
                            </div>
                            {dealerCards.map((dc) => {
                                const advice = getAdvice(playerSum, dc);
                                const isSelected = selectedHand === `${playerSum}-${dc}`;
                                
                                return (
                                    <div
                                        key={dc}
                                        onMouseEnter={() => setSelectedHand(`${playerSum}-${dc}`)}
                                        onMouseLeave={() => setSelectedHand(null)}
                                        className={`flex-1 h-8 mx-px rounded cursor-pointer transition-all duration-200 flex items-center justify-center text-xs font-bold ${advice.color} ${
                                            isSelected 
                                                ? "opacity-100 scale-110 shadow-[0_0_10px_rgba(255,235,0,0.3)] z-10 border-[#FFEB00]" 
                                                : "opacity-80 hover:opacity-100 hover:border-white/30"
                                        }`}
                                        title={`${playerSum} vs ${dc === 11 ? "A" : dc}: ${advice.full}`}
                                    >
                                        {advice.action}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
