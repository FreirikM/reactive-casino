/**
 * Blackjack Mängu Teenus
 * 
 * Peamine äriloogika: startGame, hit, stand, doubleDown
 */

import { supabase } from '../lib/supabase.js';
import type { GameStatus, BlackjackGameResponse, BlackjackActionResponse } from '../types/blackjack.types.js';
import { 
    createAndShuffleDeck, 
    calculateHandValue, 
    isBlackjack, 
    generateGameId,
    BLACKJACK_PAYOUT,
    REGULAR_WIN_PAYOUT,
    PUSH_PAYOUT,
    DEALER_STAND_VALUE
} from '../utils/blackjack-helpers.js';
import { 
    saveGameState, 
    getGameState, 
    deleteGameState, 
    logGame,
    cleanupStaleGames as cleanup
} from './blackjack-db.service.js';

export class BlackjackService {
    /**
     * Alusta uut blackjack mängu
     */
    static async startGame(userId: string, betAmount: number): Promise<BlackjackGameResponse> {
        try {
            // Valideeri panus
            if (typeof betAmount !== 'number' || !Number.isFinite(betAmount)) {
                throw new Error('Bet amount must be a valid number');
            }
            if (betAmount <= 0) throw new Error('Bet amount must be positive');
            if (betAmount > 100000) throw new Error('Bet amount exceeds maximum allowed');

            // Loe kasutaja saldo
            const { data: userData, error: userError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            if (userError) throw userError;
            if (!userData) throw new Error('User data not found');

            const currentBalance = userData.talcoin;
            if (currentBalance < betAmount) {
                throw new Error('Insufficient TalCoins for this bet');
            }

            // Võta panus maha kohe
            const newBalance = currentBalance - betAmount;
            const { error: deductError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (deductError) throw deductError;

            // Loo mäng ja jaga kaardid
            const gameId = generateGameId();
            const deck = createAndShuffleDeck();
            const playerHand = [deck.pop()!, deck.pop()!];
            const dealerHand = [deck.pop()!, deck.pop()!];
            const playerValue = calculateHandValue(playerHand);
            const dealerValue = calculateHandValue(dealerHand);

            // Kontrolli blackjacki
            let status: GameStatus = 'playing';
            let finalBalance = newBalance;
            let winnings = 0;
            let balanceChange = -betAmount;

            const playerBlackjack = isBlackjack(playerHand);
            const dealerBlackjack = isBlackjack(dealerHand);

            if (playerBlackjack && dealerBlackjack) {
                // Viik
                status = 'both_blackjack';
                winnings = betAmount;
                balanceChange = 0;
                finalBalance = currentBalance;
            } else if (playerBlackjack) {
                // Mängija blackjack
                status = 'player_blackjack';
                winnings = Math.floor(betAmount * BLACKJACK_PAYOUT);
                balanceChange = winnings - betAmount;
                finalBalance = newBalance + winnings;
            } else if (dealerBlackjack) {
                // Diileri blackjack
                status = 'dealer_win';
                winnings = 0;
                balanceChange = -betAmount;
                finalBalance = newBalance;
            }

            // Kui mäng lõppes kohe, uuenda saldot ja logi
            if (status !== 'playing') {
                const { error: winUpdateError } = await supabase
                    .from('user_data')
                    .update({ talcoin: finalBalance })
                    .eq('user_id', userId);

                if (winUpdateError) throw winUpdateError;

                await logGame(
                    userId, betAmount, balanceChange, status,
                    playerHand, dealerHand, playerValue, dealerValue,
                    currentBalance, finalBalance
                );
            }

            // Kui mäng jätkub, salvesta olek
            if (status === 'playing') {
                const gameState = {
                    gameId,
                    playerHand,
                    dealerHand: [dealerHand[0]],
                    playerHandValue: playerValue,
                    dealerHandValue: calculateHandValue([dealerHand[0]]),
                    deck,
                    status,
                    bet: betAmount,
                    balance: finalBalance,
                    canHit: true,
                    canStand: true,
                    canDoubleDown: newBalance >= betAmount
                };

                await saveGameState(userId, gameState, dealerHand);

                return {
                    success: true,
                    gameState: { ...gameState, dealerHand: [dealerHand[0]] },
                    message: 'Mäng käib! Vali Hit, Stand või Double Down!'
                };
            }

            // Mäng lõppes kohe
            return {
                success: true,
                gameState: {
                    gameId, playerHand, dealerHand,
                    playerHandValue: playerValue,
                    dealerHandValue: dealerValue,
                    deck: [], status, bet: betAmount, balance: finalBalance,
                    canHit: false, canStand: false, canDoubleDown: false
                },
                message: status === 'both_blackjack' 
                    ? '🤝 Mõlemal on Blackjack! Push!'
                    : status === 'player_blackjack'
                    ? `🎉 BLACKJACK! Sa võitsid ${winnings} TalCoini!`
                    : '😞 Diileril on Blackjack. Kaotasid.'
            };

        } catch (error: any) {
            console.error('Blackjack start error:', error);
            throw new Error(`Failed to start blackjack: ${error.message}`);
        }
    }

    /**
     * Võta veel üks kaart
     */
    static async hit(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            const { gameState, fullDealerHand } = await getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot hit when game is not playing');
            }

            // Jaga uus kaart
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = calculateHandValue(gameState.playerHand);

            // Kontrolli bust
            if (gameState.playerHandValue > 21) {
                gameState.status = 'player_bust';
                gameState.canHit = false;
                gameState.canStand = false;
                gameState.canDoubleDown = false;
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = calculateHandValue(fullDealerHand);

                // Logi kaotus
                const balanceBefore = gameState.balance + gameState.bet;
                await logGame(
                    userId, gameState.bet, -gameState.bet, 'player_bust',
                    gameState.playerHand, fullDealerHand,
                    gameState.playerHandValue, gameState.dealerHandValue,
                    balanceBefore, gameState.balance
                );

                await deleteGameState(userId, gameId);

                return {
                    success: true, gameState, winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid ${gameState.bet} TalCoini.`
                };
            }

            // Auto-stand kui 21
            if (gameState.playerHandValue === 21) {
                return await this.stand(userId, gameId);
            }

            // Salvesta uuendatud olek
            gameState.canDoubleDown = false;
            await saveGameState(userId, gameState, fullDealerHand);

            return {
                success: true,
                gameState: { ...gameState, dealerHand: [fullDealerHand[0]] },
                winnings: 0, balanceChange: 0,
                message: `Sinu käsi: ${gameState.playerHandValue}`
            };

        } catch (error: any) {
            console.error('Blackjack hit error:', error);
            throw new Error(`Failed to hit: ${error.message}`);
        }
    }

    /**
     * Lõpeta oma käik (diiler mängib)
     */
    static async stand(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            const { gameState, fullDealerHand } = await getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot stand when game is not playing');
            }

            // Diileri käik
            let dealerHand = [...fullDealerHand];
            let dealerValue = calculateHandValue(dealerHand);

            while (dealerValue < DEALER_STAND_VALUE) {
                const newCard = gameState.deck.pop()!;
                dealerHand.push(newCard);
                dealerValue = calculateHandValue(dealerHand);
            }

            const playerValue = gameState.playerHandValue;

            // Määra võitja
            let status: GameStatus;
            let winnings = 0;
            let balanceChange = -gameState.bet;
            let message = '';

            if (dealerValue > 21) {
                status = 'dealer_bust';
                winnings = Math.floor(gameState.bet * REGULAR_WIN_PAYOUT);
                balanceChange = gameState.bet;
                message = `🎉 Diiler bustis! (${dealerValue}) Sa võitsid ${winnings} TalCoini!`;
            } else if (dealerValue > playerValue) {
                status = 'dealer_win';
                message = `😞 Diiler võitis. (Diiler: ${dealerValue}, Sina: ${playerValue})`;
            } else if (playerValue > dealerValue) {
                status = 'player_win';
                winnings = Math.floor(gameState.bet * REGULAR_WIN_PAYOUT);
                balanceChange = gameState.bet;
                message = `🎉 Sa võitsid! (Sina: ${playerValue}, Diiler: ${dealerValue}) +${winnings} TalCoini!`;
            } else {
                status = 'push';
                winnings = Math.floor(gameState.bet * PUSH_PAYOUT);
                balanceChange = 0;
                message = `🤝 Push! (Mõlemad: ${playerValue}) Panus tagastatud.`;
            }

            // Uuenda saldo
            const newBalance = gameState.balance + winnings;
            const { error: updateError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (updateError) throw updateError;

            // Logi mäng
            const balanceBefore = gameState.balance + gameState.bet;
            await logGame(
                userId, gameState.bet, balanceChange, status,
                gameState.playerHand, dealerHand, playerValue, dealerValue,
                balanceBefore, newBalance
            );

            await deleteGameState(userId, gameId);

            // Tagasta tulemus
            gameState.status = status;
            gameState.dealerHand = dealerHand;
            gameState.dealerHandValue = dealerValue;
            gameState.balance = newBalance;
            gameState.canHit = false;
            gameState.canStand = false;
            gameState.canDoubleDown = false;

            return { success: true, gameState, winnings, balanceChange, message };

        } catch (error: any) {
            console.error('Blackjack stand error:', error);
            throw new Error(`Failed to stand: ${error.message}`);
        }
    }

    /**
     * Kahekordista panus ja võta üks kaart
     */
    static async doubleDown(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            const { gameState, fullDealerHand } = await getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot double down when game is not playing');
            }
            if (!gameState.canDoubleDown) {
                throw new Error('Cannot double down at this point');
            }

            // Kontrolli saldot
            const { data: userData } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            if (!userData) throw new Error('User data not found');

            const additionalBet = gameState.bet;
            if (userData.talcoin < additionalBet) {
                throw new Error('Insufficient TalCoins for double down');
            }

            // Kahekordista panus
            gameState.bet = gameState.bet * 2;
            const balanceAfterBet = userData.talcoin - additionalBet;
            
            const { error: deductError } = await supabase
                .from('user_data')
                .update({ talcoin: balanceAfterBet })
                .eq('user_id', userId);

            if (deductError) throw deductError;

            gameState.balance = balanceAfterBet;

            // Võta üks kaart
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = calculateHandValue(gameState.playerHand);

            // Kontrolli bust
            if (gameState.playerHandValue > 21) {
                gameState.status = 'player_bust';
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = calculateHandValue(fullDealerHand);

                const balanceBefore = balanceAfterBet + gameState.bet;
                await logGame(
                    userId, gameState.bet, -gameState.bet, 'player_bust',
                    gameState.playerHand, fullDealerHand,
                    gameState.playerHandValue, gameState.dealerHandValue,
                    balanceBefore, balanceAfterBet
                );

                await deleteGameState(userId, gameId);

                return {
                    success: true, gameState, winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid ${gameState.bet} TalCoini.`
                };
            }

            // Auto-stand
            await saveGameState(userId, gameState, fullDealerHand);
            return await this.stand(userId, gameId);

        } catch (error: any) {
            console.error('Blackjack double down error:', error);
            throw new Error(`Failed to double down: ${error.message}`);
        }
    }

    /**
     * Puhasta vanad mängud (wrapper)
     */
    static async cleanupStaleGames(olderThanHours: number = 1): Promise<number> {
        return cleanup(olderThanHours);
    }

    /**
     * Hangi kasutaja blackjack mängu statistika
     */
    static async getUserStats(userId: string): Promise<{
        totalGamesPlayed: number
        totalWins: number
        biggestWin: number
        totalCoinsWon: number
    }> {
        try {
            // Päri kõik kasutaja blackjack mängu kirjed
            const { data: games, error } = await supabase
                .from('blackjack_log')
                .select('game_status, winnings, balance_change')
                .eq('user_id', userId);

            if (error) throw error;

            // Kui ühtegi mängu pole, tagasta 0-d
            if (!games || games.length === 0) {
                return {
                    totalGamesPlayed: 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                };
            }

            // Arvuta statistika
            const totalGamesPlayed = games.length;
            
            // Loe võitude arv (player_win, dealer_bust, player_blackjack)
            const winStatuses = ['player_win', 'dealer_bust', 'player_blackjack'];
            const totalWins = games.filter(g => winStatuses.includes(g.game_status)).length;
            
            // Leia suurim võit
            const biggestWin = Math.max(...games.map(g => g.winnings || 0));
            
            // Arvuta kokku võidetud mündid (positiivsed balance_change'id)
            const totalCoinsWon = games
                .filter(g => g.balance_change > 0)
                .reduce((sum, g) => sum + g.balance_change, 0);

            return {
                totalGamesPlayed,
                totalWins,
                biggestWin,
                totalCoinsWon
            };
        } catch (error: any) {
            console.error('Failed to fetch blackjack stats:', error);
            throw new Error(`Failed to fetch statistics: ${error.message}`);
        }
    }
}
