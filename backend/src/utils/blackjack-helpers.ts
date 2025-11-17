/**
 * Blackjack Mängu Abifunktsioonid
 * 
 * Kaartide genereerimine, väärtuste arvutamine ja ID loomine.
 */

import type { Card, Suit, Rank } from '../types/blackjack.types.js';

// Blackjacki reeglite konstandid
export const BLACKJACK_PAYOUT = 2.5;
export const REGULAR_WIN_PAYOUT = 2.0;
export const PUSH_PAYOUT = 1.0;
export const DEALER_STAND_VALUE = 17;

/**
 * Loo ja sega 52-kaardine kaardipakk
 */
export function createAndShuffleDeck(): Card[] {
    const suits: Suit[] = ['♠', '♥', '♦', '♣'];
    const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck: Card[] = [];

    // Loo kõik 52 kaarti
    for (const suit of suits) {
        for (const rank of ranks) {
            deck.push({ suit, rank });
        }
    }

    // Fisher-Yates segamine
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

/**
 * Arvuta käe koguväärtus (ässad = 11 või 1)
 */
export function calculateHandValue(hand: Card[]): number {
    let total = 0;
    let aces = 0;

    for (const card of hand) {
        if (card.rank === 'A') {
            aces++;
            total += 11;
        } else if (['J', 'Q', 'K'].includes(card.rank)) {
            total += 10;
        } else {
            total += parseInt(card.rank);
        }
    }

    // Muuda ässad 1-ks kui vaja
    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }

    return total;
}

/**
 * Kontrolli kas on blackjack (21 kahest kaardist)
 */
export function isBlackjack(hand: Card[]): boolean {
    return hand.length === 2 && calculateHandValue(hand) === 21;
}

/**
 * Genereeri unikaalne mängu ID
 */
export function generateGameId(): string {
    return `bj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

