/**
 * Blackjack Andmebaasi Teenus
 * 
 * Haldab blackjack_active_games ja blackjack_log tabeleid.
 */

import { supabase } from '../lib/supabase.js';
import type { Card, GameStatus, BlackjackLog, BlackjackGameState } from '../types/blackjack.types.js';
import { StatsService } from './stats.service.js';

/**
 * Salvesta pooleliolev mäng andmebaasi
 */
export async function saveGameState(
    userId: string,
    gameState: BlackjackGameState,
    fullDealerHand: Card[]
): Promise<void> {
    const { error } = await supabase
        .from('blackjack_active_games')
        .upsert({
            user_id: userId,
            game_id: gameState.gameId,
            player_hand: JSON.stringify(gameState.playerHand),
            dealer_hand: JSON.stringify(fullDealerHand),
            deck: JSON.stringify(gameState.deck),
            status: gameState.status,
            bet: gameState.bet,
            updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

    if (error) throw error;
}

/**
 * Loe mängu olek andmebaasist
 */
export async function getGameState(
    userId: string,
    gameId: string
): Promise<{ gameState: BlackjackGameState; fullDealerHand: Card[] }> {
    // Loe mängu andmed
    const { data, error } = await supabase
        .from('blackjack_active_games')
        .select('*')
        .eq('user_id', userId)
        .eq('game_id', gameId)
        .single();

    if (error) throw error;
    if (!data) throw new Error('Game not found');

    // Parse JSON väljad
    const playerHand = JSON.parse(data.player_hand);
    const fullDealerHand = JSON.parse(data.dealer_hand);
    const deck = JSON.parse(data.deck);

    // Loe praegune saldo
    const { data: userData } = await supabase
        .from('user_data')
        .select('talcoin')
        .eq('user_id', userId)
        .single();

    const { calculateHandValue } = await import('../utils/blackjack-helpers.js');

    const gameState: BlackjackGameState = {
        gameId: data.game_id,
        playerHand,
        dealerHand: [fullDealerHand[0]],
        playerHandValue: calculateHandValue(playerHand),
        dealerHandValue: calculateHandValue([fullDealerHand[0]]),
        deck,
        status: data.status,
        bet: data.bet,
        balance: userData!.talcoin,
        canHit: data.status === 'playing',
        canStand: data.status === 'playing',
        canDoubleDown: data.status === 'playing' && playerHand.length === 2
    };

    return { gameState, fullDealerHand };
}

/**
 * Kustuta mängu olek
 */
export async function deleteGameState(userId: string, gameId: string): Promise<void> {
    await supabase
        .from('blackjack_active_games')
        .delete()
        .eq('user_id', userId)
        .eq('game_id', gameId);
}

/**
 * Logi mäng blackjack_log tabelisse
 */
export async function logGame(
    userId: string,
    betAmount: number,
    balanceChange: number,
    status: GameStatus,
    playerHand: Card[],
    dealerHand: Card[],
    playerValue: number,
    dealerValue: number,
    balanceBefore: number,
    balanceAfter: number
): Promise<void> {
    const winnings = balanceChange + betAmount;

    const logEntry: Omit<BlackjackLog, 'id' | 'created_at' | 'played_at'> = {
        user_id: userId,
        bet_amount: betAmount,
        winnings,
        game_status: status,
        player_hand: playerHand,
        dealer_hand: dealerHand,
        player_hand_value: playerValue,
        dealer_hand_value: dealerValue,
        balance_before: balanceBefore,
        balance_after: balanceAfter,
        balance_change: balanceChange
    };

    const { error } = await supabase
        .from('blackjack_log')
        .insert(logEntry);

    if (error) {
        console.error('Failed to log blackjack game:', error);
    } else {
        console.log(`🃏 Blackjack: User ${userId}, ${status}, bet ${betAmount}, change ${balanceChange}`);
    }

    // Update statistics (incremental update - no log scanning!)
    const isWin = winnings > 0;
    await StatsService.updateGameStats(userId, 'blackjack', isWin, winnings);
}

/**
 * Puhasta vanad pooleliolevad mängud (>1h)
 */
export async function cleanupStaleGames(olderThanHours: number = 1): Promise<number> {
    try {
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - olderThanHours);

        const { data, error } = await supabase
            .from('blackjack_active_games')
            .delete()
            .lt('updated_at', cutoffTime.toISOString())
            .select();

        if (error) {
            console.error('Failed to cleanup stale games:', error);
            return 0;
        }

        const deletedCount = data?.length || 0;
        if (deletedCount > 0) {
            console.log(`🧹 Cleaned up ${deletedCount} stale blackjack game(s)`);
        }

        return deletedCount;
    } catch (error: any) {
        console.error('Error during cleanup:', error);
        return 0;
    }
}

