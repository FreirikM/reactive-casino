/**
 * Blackjack kaardi komponendid
 * 
 * Sisaldab kaardi visuaalset esitust ja animatsioone.
 * Optimeeritud React.memo abil, et vältida tarbetuid uuesti renderdamisi.
 */

import React from 'react';
import type { Card as CardType } from '@/types/blackjack.types';

/**
 * Kaardi komponent
 * 
 * Näitab üht mängukaardi koos mastiga ja väärtusega.
 * Punased kaardid (♥ ♦) ja mustad kaardid (♠ ♣).
 * 
 * Kasutab React.memo optimiseerimist - komponent uuendub
 * ainult kui kaardi andmed muutuvad.
 */
interface CardProps {
    card: CardType;
    /** Kaardi indeks käes (kasut animatsioonide jaoks) */
    index?: number;
}

export const Card = React.memo(({ card, index = 0 }: CardProps) => {
    // Määra kaardi värv vastavalt mastile
    const isRed = card.suit === '♥' || card.suit === '♦';
    const colorClass = isRed ? 'text-red-600' : 'text-black';

    // Animatsioon: iga kaart ilmub järjest väikese viivitusega
    const animationDelay = index * 100; // 100ms viivitus kaardi kohta

    return (
        <div
            className="w-12 h-20 sm:w-16 sm:h-24 md:w-20 md:h-28 bg-white border-2 border-gray-800 rounded-lg flex flex-col items-center justify-between p-1 shadow-lg transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 animate-dealCard"
            style={{
                animationDelay: `${animationDelay}ms`,
            }}
        >
            {/* Ülemine väärtus */}
            <div className={`text-base sm:text-xl md:text-2xl font-bold ${colorClass}`}>
                {card.rank}
            </div>
            
            {/* Keskmine mast (suur) */}
            <div className={`text-2xl sm:text-3xl md:text-4xl ${colorClass}`}>
                {card.suit}
            </div>
            
            {/* Alumine väärtus */}
            <div className={`text-base sm:text-xl md:text-2xl font-bold ${colorClass}`}>
                {card.rank}
            </div>
        </div>
    );
});

// Määrame display name debuggimise jaoks
Card.displayName = 'Card';

/**
 * Peidetud kaardi komponent
 * 
 * Näitab kaardi tagakülge (kasutatakse diileri peidetud kaardi jaoks).
 */
export const HiddenCard = React.memo(({ index = 0 }: { index?: number }) => {
    const animationDelay = index * 100;

    return (
        <div
            className="w-12 h-20 sm:w-16 sm:h-24 md:w-20 md:h-28 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 border-2 border-white rounded-lg flex items-center justify-center shadow-lg animate-dealCard"
            style={{
                animationDelay: `${animationDelay}ms`,
            }}
        >
            {/* Kaardi tagakülje muster */}
            <div className="text-white text-3xl sm:text-4xl md:text-5xl opacity-50">
                🂠
            </div>
        </div>
    );
});

HiddenCard.displayName = 'HiddenCard';

