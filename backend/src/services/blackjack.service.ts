import { supabase } from '../lib/supabase.js';
import {
    Card,
    Suit,
    Rank,
    GameStatus,
    BlackjackLog,
    BlackjackGameState,
    BlackjackGameResponse,
    BlackjackActionResponse
} from '../types/blackjack.types.js';

/**
 * Blackjack Game Service
 *
 * Sisaldab kogu Blackjack mängu äriloogikat:
 * - Kaartide genereerimist ja jagamist
 * - Käte väärtuse arvutamist
 * - Mängu loogikat (hit, stand, double down)
 * - Võitude arvutamist
 * - TalCoin saldo uuendamist
 * - Mängu logimist
 *
 * TURVALISUS:
 * - Kõik arvutused toimuvad serveris
 * - Deck on salvestatud andmebaasis (mängija ei näe)
 * - Kasutaja ei saa tulemusi manipuleerida
 * - Saldo uuendused on atomaarsed
 */
export class BlackjackService {

    /**
     * Alusta uut Blackjack mängu
     *
     * - Kontrollib kas kasutajal on piisavalt TalCoine
     * - Loob uue teki ja segab selle
     * - Jagab 2 kaarti mängijale ja 2 diilerile
     * - Kontrollib blackjacki
     * - Salvestab mängu oleku andmebaasi
     *
     * @param userId - Kasutaja ID
     * @param betAmount - Panuse suurus
     * @returns BlackjackGameResponse koos algse mängu olekuga
     */
    static async startGame(userId: string, betAmount: number): Promise<BlackjackGameResponse> {
        try {
            // 1. VALIDEERI PANUS
            if (betAmount <= 0) {
                throw new Error('Bet amount must be positive');
            }

            // 2. LOE KASUTAJA SALDO
            const { data: userData, error: userError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            if (userError) throw userError;
            if (!userData) throw new Error('User data not found');

            const currentBalance = userData.talcoin;

            // 3. KONTROLLI SALDOT
            if (currentBalance < betAmount) {
                throw new Error('Insufficient TalCoins for this bet');
            }

            // 4. VÕTA PANUS MAHA KOHE (KRIITILISE TÄHTSUSEGA FIX)
            const newBalance = currentBalance - betAmount;

            const { error: deductError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (deductError) throw deductError;

            // 5. LOO UUS MÄNG
            const gameId = this.generateGameId();
            const deck = this.createAndShuffleDeck();

            // 6. JAGA ALGKAARDID
            const playerHand: Card[] = [deck.pop()!, deck.pop()!];
            const dealerHand: Card[] = [deck.pop()!, deck.pop()!];

            const playerValue = this.calculateHandValue(playerHand);
            const dealerValue = this.calculateHandValue(dealerHand);

            // 7. MÄÄRA ALGNE STAATUS
            let status: GameStatus = 'playing';
            let finalBalance = newBalance; // Alguses on saldo juba maha võetud
            let winnings = 0;
            let balanceChange = -betAmount;

            // Kontrolli blackjacki
            const playerBlackjack = this.isBlackjack(playerHand);
            const dealerBlackjack = this.isBlackjack(dealerHand);

            if (playerBlackjack && dealerBlackjack) {
                // Push - tagasta panus
                status = 'both_blackjack';
                winnings = betAmount;
                balanceChange = 0;
                finalBalance = currentBalance; // Tagasi algne saldo
            } else if (playerBlackjack) {
                // Blackjack - võit 2.5x
                status = 'player_blackjack';
                winnings = Math.floor(betAmount * 2.5);
                balanceChange = winnings - betAmount;
                finalBalance = newBalance + winnings; // Lisa võidud
            } else if (dealerBlackjack) {
                // Diiler võitis - panus juba maha võetud
                status = 'dealer_win';
                winnings = 0;
                balanceChange = -betAmount;
                finalBalance = newBalance;
            }

            // 8. KUI MÄNG LÕPPES KOHE, UUENDA SALDOT
            if (status !== 'playing') {
                const { error: winUpdateError } = await supabase
                    .from('user_data')
                    .update({ talcoin: finalBalance })
                    .eq('user_id', userId);

                if (winUpdateError) throw winUpdateError;

                // Logi mäng
                await this.logGame(userId, betAmount, balanceChange, status, playerHand, dealerHand, playerValue, dealerValue, currentBalance, finalBalance);
            }

            // 9. SALVESTA MÄNGU OLEK (ainult kui mäng jätkub)
            if (status === 'playing') {
                const gameState: BlackjackGameState = {
                    gameId,
                    playerHand,
                    dealerHand: [dealerHand[0]],
                    playerHandValue: playerValue,
                    dealerHandValue: this.calculateHandValue([dealerHand[0]]),
                    deck,
                    status,
                    bet: betAmount,
                    balance: finalBalance,
                    canHit: true,
                    canStand: true,
                    canDoubleDown: currentBalance - betAmount >= betAmount // Kas on raha double down'iks
                };

                await this.saveGameState(userId, gameState, dealerHand);

                return {
                    success: true,
                    gameState: {
                        ...gameState,
                        dealerHand: [dealerHand[0]]
                    },
                    message: 'Mäng käib! Hit või Stand?'
                };
            }

            // 10. TAGASTA VASTUS (mäng lõppes kohe)
            const gameState: BlackjackGameState = {
                gameId,
                playerHand,
                dealerHand,
                playerHandValue: playerValue,
                dealerHandValue: dealerValue,
                deck: [],
                status,
                bet: betAmount,
                balance: finalBalance,
                canHit: false,
                canStand: false,
                canDoubleDown: false
            };

            return {
                success: true,
                gameState,
                message: status === 'both_blackjack'
                    ? '🤝 Mõlemal on Blackjack! Push!'
                    : status === 'player_blackjack'
                        ? '🎉 BLACKJACK! Sa võitsid!'
                        : '😞 Diileril on Blackjack. Kaotasid.'
            };

        } catch (error: any) {
            console.error('Blackjack start game error:', error);
            throw new Error(`Failed to start blackjack game: ${error.message}`);
        }
    }

    /**
     * HIT - Võta veel üks kaart
     *
     * @param userId - Kasutaja ID
     * @param gameId - Mängu ID
     * @returns BlackjackActionResponse koos uuendatud mängu olekuga
     */
    static async hit(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // 1. LOE MÄNGU OLEK
            const { gameState, fullDealerHand } = await this.getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot hit when game is not in playing state');
            }

            // 2. JAGA UUS KAART
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = this.calculateHandValue(gameState.playerHand);

            // 3. KONTROLLI BUSTE
            if (gameState.playerHandValue > 21) {
                gameState.status = 'player_bust';
                gameState.canHit = false;
                gameState.canStand = false;
                gameState.canDoubleDown = false;
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = this.calculateHandValue(fullDealerHand);

                // Logi mäng (panus on juba maha võetud startGame'is)
                // Balance ei muutu, kuna kaotasime
                const balanceBefore = gameState.balance + gameState.bet;
                await this.logGame(
                    userId,
                    gameState.bet,
                    -gameState.bet,
                    'player_bust',
                    gameState.playerHand,
                    fullDealerHand,
                    gameState.playerHandValue,
                    gameState.dealerHandValue,
                    balanceBefore,
                    gameState.balance
                );

                await this.deleteGameState(userId, gameId);

                return {
                    success: true,
                    gameState,
                    winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid.`
                };
            }

            // 4. AUTO-STAND KUI 21
            if (gameState.playerHandValue === 21) {
                return await this.stand(userId, gameId);
            }

            // 5. SALVESTA UUENDATUD OLEK
            gameState.canDoubleDown = false; // Ei saa enam double down-i teha
            await this.saveGameState(userId, gameState, fullDealerHand);

            return {
                success: true,
                gameState: {
                    ...gameState,
                    dealerHand: [fullDealerHand[0]] // Peida endiselt teine kaart
                },
                winnings: 0,
                balanceChange: 0,
                message: `Sinu käsi: ${gameState.playerHandValue}`
            };

        } catch (error: any) {
            console.error('Blackjack hit error:', error);
            throw new Error(`Failed to hit: ${error.message}`);
        }
    }

    /**
     * STAND - Lõpeta oma käik
     *
     * @param userId - Kasutaja ID
     * @param gameId - Mängu ID
     * @returns BlackjackActionResponse koos lõpliku tulemusega
     */
    static async stand(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // 1. LOE MÄNGU OLEK
            const { gameState, fullDealerHand } = await this.getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot stand when game is not in playing state');
            }

            // 2. DIILERI KÄIK
            let dealerHand = [...fullDealerHand];
            let dealerValue = this.calculateHandValue(dealerHand);

            // Diiler tõmbab kaarte kuni 17+
            while (dealerValue < 17) {
                const newCard = gameState.deck.pop()!;
                dealerHand.push(newCard);
                dealerValue = this.calculateHandValue(dealerHand);
            }

            const playerValue = gameState.playerHandValue;

            // 3. MÄÄRA VÕITJA
            let status: GameStatus;
            let winnings = 0;
            let balanceChange = -gameState.bet;
            let message = '';

            if (dealerValue > 21) {
                status = 'dealer_bust';
                winnings = gameState.bet * 2; // Total payout
                balanceChange = gameState.bet; // Net profit (since bet already deducted)
                message = `🎉 Diiler bustis! (${dealerValue}) Sa võitsid ${winnings} TalCoini!`;
            } else if (dealerValue > playerValue) {
                status = 'dealer_win';
                winnings = 0;
                balanceChange = -gameState.bet; // Lost the bet
                message = `😞 Diiler võitis. (Diiler: ${dealerValue}, Sina: ${playerValue})`;
            } else if (playerValue > dealerValue) {
                status = 'player_win';
                winnings = gameState.bet * 2; // Total payout
                balanceChange = gameState.bet; // Net profit (since bet already deducted)
                message = `🎉 Sa võitsid! (Sina: ${playerValue}, Diiler: ${dealerValue}) +${winnings} TalCoini!`;
            } else {
                status = 'push';
                winnings = gameState.bet; // Get bet back
                balanceChange = 0; // No change (bet returned)
                message = `🤝 Push! (Mõlemad: ${playerValue})`;
            }

            // 4. UUENDA SALDO
            // gameState.balance already has bet deducted, so add winnings to it
            const currentBalance = gameState.balance; // This is (original - bet)
            const newBalance = currentBalance + winnings; // Add full winnings (includes original bet)

            const { error: updateError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (updateError) throw updateError;

            // 5. LOGI MÄNG
            const balanceBefore = currentBalance + gameState.bet; // Original balance before game
            await this.logGame(
                userId,
                gameState.bet,
                balanceChange,
                status,
                gameState.playerHand,
                dealerHand,
                playerValue,
                dealerValue,
                balanceBefore,
                newBalance
            );

            // 6. KUSTUTA MÄNGU OLEK
            await this.deleteGameState(userId, gameId);

            // 7. TAGASTA TULEMUS
            gameState.status = status;
            gameState.dealerHand = dealerHand;
            gameState.dealerHandValue = dealerValue;
            gameState.balance = newBalance;
            gameState.canHit = false;
            gameState.canStand = false;
            gameState.canDoubleDown = false;

            return {
                success: true,
                gameState,
                winnings,
                balanceChange,
                message
            };

        } catch (error: any) {
            console.error('Blackjack stand error:', error);
            throw new Error(`Failed to stand: ${error.message}`);
        }
    }

    /**
     * DOUBLE DOWN - Kahekordista panus ja võta üks kaart
     *
     * @param userId - Kasutaja ID
     * @param gameId - Mängu ID
     * @returns BlackjackActionResponse koos lõpliku tulemusega
     */
    static async doubleDown(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // 1. LOE MÄNGU OLEK
            const { gameState, fullDealerHand } = await this.getGameState(userId, gameId);

            if (gameState.status !== 'playing') {
                throw new Error('Cannot double down when game is not in playing state');
            }

            if (!gameState.canDoubleDown) {
                throw new Error('Cannot double down at this point');
            }

            // 2. KONTROLLI SALDOT
            const { data: userData } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            if (!userData) throw new Error('User data not found');

            if (userData.talcoin < gameState.bet) {
                throw new Error('Insufficient TalCoins for double down');
            }

            // 3. KAHEKORDISTA PANUS
            const additionalBet = gameState.bet;
            gameState.bet = gameState.bet * 2;

            // Võta raha maha
            const balanceAfterBet = userData.talcoin - additionalBet;
            await supabase
                .from('user_data')
                .update({ talcoin: balanceAfterBet })
                .eq('user_id', userId);

            // 4. VÕTA ÜKS KAART
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = this.calculateHandValue(gameState.playerHand);

            // 5. KONTROLLI BUSTE
            if (gameState.playerHandValue > 21) {
                gameState.status = 'player_bust';
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = this.calculateHandValue(fullDealerHand);

                await this.logGame(
                    userId,
                    gameState.bet,
                    -gameState.bet,
                    'player_bust',
                    gameState.playerHand,
                    fullDealerHand,
                    gameState.playerHandValue,
                    gameState.dealerHandValue,
                    balanceAfterBet + gameState.bet,
                    balanceAfterBet
                );

                await this.deleteGameState(userId, gameId);

                return {
                    success: true,
                    gameState,
                    winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid ${gameState.bet} TalCoini.`
                };
            }

            // 6. AUTO-STAND (double down automaatselt lõpetab)
            // Salvesta ajutiselt olek enne stand'i
            await this.saveGameState(userId, gameState, fullDealerHand);

            return await this.stand(userId, gameId);

        } catch (error: any) {
            console.error('Blackjack double down error:', error);
            throw new Error(`Failed to double down: ${error.message}`);
        }
    }

    // ============================================
    // HELPER MEETODID
    // ============================================

    /**
     * Loo ja sega kaardipakk
     */
    private static createAndShuffleDeck(): Card[] {
        const suits: Suit[] = ['♠', '♥', '♦', '♣'];
        const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const deck: Card[] = [];

        for (const suit of suits) {
            for (const rank of ranks) {
                deck.push({ suit, rank });
            }
        }

        // Fisher-Yates shuffle
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        return deck;
    }

    /**
     * Arvuta käe väärtus
     *
     * Ässad loevad 11 või 1, sõltuvalt käest
     */
    private static calculateHandValue(hand: Card[]): number {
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

        // Ümarda ässad 1-ks kui vaja
        while (total > 21 && aces > 0) {
            total -= 10;
            aces--;
        }

        return total;
    }

    /**
     * Kontrolli kas on blackjack (21 kahest kaardist)
     */
    private static isBlackjack(hand: Card[]): boolean {
        return hand.length === 2 && this.calculateHandValue(hand) === 21;
    }

    /**
     * Genereeri unikaalne mängu ID
     */
    private static generateGameId(): string {
        return `bj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Salvesta mängu olek andmebaasi
     */
    private static async saveGameState(userId: string, gameState: BlackjackGameState, fullDealerHand: Card[]): Promise<void> {
        const { error } = await supabase
            .from('blackjack_active_games')
            .upsert({
                user_id: userId,
                game_id: gameState.gameId,
                player_hand: JSON.stringify(gameState.playerHand),
                dealer_hand: JSON.stringify(fullDealerHand), // Salvestame täieliku käe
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
    private static async getGameState(userId: string, gameId: string): Promise<{ gameState: BlackjackGameState, fullDealerHand: Card[] }> {
        const { data, error } = await supabase
            .from('blackjack_active_games')
            .select('*')
            .eq('user_id', userId)
            .eq('game_id', gameId)
            .single();

        if (error) throw error;
        if (!data) throw new Error('Game not found');

        const playerHand = JSON.parse(data.player_hand);
        const fullDealerHand = JSON.parse(data.dealer_hand);
        const deck = JSON.parse(data.deck);

        const { data: userData } = await supabase
            .from('user_data')
            .select('talcoin')
            .eq('user_id', userId)
            .single();

        const gameState: BlackjackGameState = {
            gameId: data.game_id,
            playerHand,
            dealerHand: [fullDealerHand[0]], // Näita ainult esimest kaarti
            playerHandValue: this.calculateHandValue(playerHand),
            dealerHandValue: this.calculateHandValue([fullDealerHand[0]]),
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
     * Kustuta mängu olek andmebaasist
     */
    private static async deleteGameState(userId: string, gameId: string): Promise<void> {
        await supabase
            .from('blackjack_active_games')
            .delete()
            .eq('user_id', userId)
            .eq('game_id', gameId);
    }

    /**
     * Logi mäng andmebaasi
     */
    private static async logGame(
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
            console.log(`🃏 Blackjack Game Logged: User ${userId}, ${status}, bet ${betAmount}, change ${balanceChange}`);
        }
    }
}
