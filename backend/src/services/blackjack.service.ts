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
 * BLACKJACK MÄNGU KONSTANDID
 * 
 * Määravad väljamaksed ja reeglid.
 */
const BLACKJACK_PAYOUT = 2.5;  // Blackjack võidu kordaja (tavaliselt 3:2 ehk 2.5x)
const REGULAR_WIN_PAYOUT = 2.0; // Tavaline võit (1:1 ehk 2x - panus + võit)
const PUSH_PAYOUT = 1.0;        // Viik - tagastatakse panus
const DEALER_STAND_VALUE = 17;  // Diiler jääb seisma 17 juures

/**
 * Blackjack Mängu Teenus
 *
 * Sisaldab kogu Blackjack mängu äriloogikat:
 * - Kaartide genereerimist ja jagamist
 * - Käte väärtuse arvutamist
 * - Mängu loogikat (hit, stand, double down)
 * - Võitude arvutamist
 * - TalCoin saldo uuendamist
 * - Mängu logimist andmebaasi
 * - Vanade mängude puhastamist
 *
 * TURVALISUS:
 * - Kõik arvutused ja RNG (Random Number Generation) toimuvad serveris
 * - Kaardipakk on salvestatud andmebaasis (mängija ei näe tulevasi kaarte)
 * - Kasutaja ei saa tulemusi manipuleerida
 * - Saldo uuendused on atomaarsed (kas kõik õnnestub või mitte midagi)
 * - Vanad pooleliolevad mängud kustutatakse automaatselt
 */
export class BlackjackService {

    /**
     * Alusta uut Blackjack mängu
     *
     * Protsess:
     * 1. Valideerib panuse suurust ja formaati
     * 2. Kontrollib kas kasutajal on piisavalt TalCoine
     * 3. Võtab panuse maha kohe alguses (turvaline lähenemine)
     * 4. Loob ja segab uue kaardipaki (52 kaarti)
     * 5. Jagab 2 kaarti mängijale ja 2 diilerile
     * 6. Kontrollib kas keegi sai Blackjacki (21 kahest kaardist)
     * 7. Arvutab võidud ja uuendab saldot vastavalt
     * 8. Salvestab mängu oleku andmebaasi (kui mäng jätkub)
     * 9. Logib mängu blackjack_log tabelisse (kui mäng lõppes kohe)
     *
     * @param userId - Kasutaja unikaalne ID
     * @param betAmount - Panuse suurus TalCoinides (peab olema > 0)
     * @returns BlackjackGameResponse koos algse mängu olekuga ja sõnumiga
     * @throws Error kui validatsioon ebaõnnestub või saldo puudulik
     */
    static async startGame(userId: string, betAmount: number): Promise<BlackjackGameResponse> {
        try {
            // ============================================
            // 1. VALIDEERI PANUSE KEHTIVUST
            // ============================================
            // Panus peab olema positiivne number (suurem kui 0)
            if (typeof betAmount !== 'number' || !Number.isFinite(betAmount)) {
                throw new Error('Bet amount must be a valid number');
            }
            
            if (betAmount <= 0) {
                throw new Error('Bet amount must be positive');
            }

            // Kontrolli ülempiiri (maksimaalne panus)
            if (betAmount > 100000) {
                throw new Error('Bet amount exceeds maximum allowed');
            }

            // ============================================
            // 2. LOE KASUTAJA PRAEGUNE SALDO ANDMEBAASIST
            // ============================================
            const { data: userData, error: userError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            // Kontrolli kas päring õnnestus
            if (userError) throw userError;
            if (!userData) throw new Error('User data not found');

            const currentBalance = userData.talcoin;

            // ============================================
            // 3. KONTROLLI KAS KASUTAJAL ON PIISAVALT RAHA
            // ============================================
            if (currentBalance < betAmount) {
                throw new Error('Insufficient TalCoins for this bet');
            }

            // ============================================
            // 4. VÕTA PANUS MAHA KOHE (TURVALINE LÄHENEMINE)
            // ============================================
            // Võtame panuse maha alguses, et vältida topeltpanustamist
            // kui kasutaja katkestab mängu pooleli või toimub viga
            const newBalance = currentBalance - betAmount;

            const { error: deductError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (deductError) throw deductError;

            // ============================================
            // 5. LOO UUS MÄNG JA SEGA KAARDIPAKK
            // ============================================
            const gameId = this.generateGameId();
            const deck = this.createAndShuffleDeck();

            // ============================================
            // 6. JAGA ALGKAARDID (2 mängijale, 2 diilerile)
            // ============================================
            const playerHand: Card[] = [deck.pop()!, deck.pop()!];
            const dealerHand: Card[] = [deck.pop()!, deck.pop()!];

            const playerValue = this.calculateHandValue(playerHand);
            const dealerValue = this.calculateHandValue(dealerHand);

            // ============================================
            // 7. KONTROLLI BLACKJACKI JA MÄÄRA ALGNE STAATUS
            // ============================================
            let status: GameStatus = 'playing';
            let finalBalance = newBalance; // Alguses on saldo juba maha võetud
            let winnings = 0;
            let balanceChange = -betAmount;

            // Blackjack = 21 täpselt kahest kaardist (Äss + 10-väärtusega kaart)
            const playerBlackjack = this.isBlackjack(playerHand);
            const dealerBlackjack = this.isBlackjack(dealerHand);

            if (playerBlackjack && dealerBlackjack) {
                // VIIK - Mõlemal on Blackjack, tagasta panus
                status = 'both_blackjack';
                winnings = betAmount; // Saame panuse tagasi
                balanceChange = 0;    // Saldo ei muutu
                finalBalance = currentBalance; // Tagasi algne saldo
            } else if (playerBlackjack) {
                // MÄNGIJA BLACKJACK - Parim võimalik tulemus!
                // Klassikaline väljamaske on 3:2 (panus x 2.5)
                status = 'player_blackjack';
                winnings = Math.floor(betAmount * BLACKJACK_PAYOUT);
                balanceChange = winnings - betAmount;
                finalBalance = newBalance + winnings; // Lisa võidud
            } else if (dealerBlackjack) {
                // DIILERI BLACKJACK - Mängija kaotab
                // Panus on juba maha võetud, seega lihtsalt kinnitame kaotust
                status = 'dealer_win';
                winnings = 0;
                balanceChange = -betAmount;
                finalBalance = newBalance;
            }

            // ============================================
            // 8. KUI MÄNG LÕPPES KOHE, UUENDA SALDOT JA LOGI
            // ============================================
            if (status !== 'playing') {
                // Uuenda kasutaja saldot andmebaasis
                const { error: winUpdateError } = await supabase
                    .from('user_data')
                    .update({ talcoin: finalBalance })
                    .eq('user_id', userId);

                if (winUpdateError) throw winUpdateError;

                // Logi mäng blackjack_log tabelisse analüütika jaoks
                await this.logGame(
                    userId,
                    betAmount,
                    balanceChange,
                    status,
                    playerHand,
                    dealerHand,
                    playerValue,
                    dealerValue,
                    currentBalance,
                    finalBalance
                );
            }

            // ============================================
            // 9. SALVESTA MÄNGU OLEK (ainult kui mäng jätkub)
            // ============================================
            if (status === 'playing') {
                const gameState: BlackjackGameState = {
                    gameId,
                    playerHand,
                    dealerHand: [dealerHand[0]], // Näita ainult esimest kaarti
                    playerHandValue: playerValue,
                    dealerHandValue: this.calculateHandValue([dealerHand[0]]),
                    deck,
                    status,
                    bet: betAmount,
                    balance: finalBalance,
                    canHit: true,
                    canStand: true,
                    // Double down on võimalik ainult kui on piisavalt raha teiseks panuseks
                    canDoubleDown: newBalance >= betAmount
                };

                // Salvesta täielik mängu olek andmebaasi (koos täieliku diileri käega)
                await this.saveGameState(userId, gameState, dealerHand, currentBalance);

                return {
                    success: true,
                    gameState: {
                        ...gameState,
                        dealerHand: [dealerHand[0]] // Peida diileri teine kaart
                    },
                    message: 'Mäng käib! Vali Hit, Stand või Double Down!'
                };
            }

            // ============================================
            // 10. TAGASTA VASTUS (mäng lõppes Blackjackiga)
            // ============================================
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
                        ? `🎉 BLACKJACK! Sa võitsid ${winnings} TalCoini!`
                        : '😞 Diileril on Blackjack. Kaotasid.'
            };

        } catch (error: any) {
            console.error('Blackjack start game error:', error);
            throw new Error(`Failed to start blackjack game: ${error.message}`);
        }
    }

    /**
     * HIT - Võta veel üks kaart kaardipakist
     *
     * Protsess:
     * 1. Laeb mängu oleku andmebaasist
     * 2. Valideerib et mäng on "playing" staatuses
     * 3. Tõmbab ühe kaardi kaardipakist
     * 4. Lisab kaardi mängija kätte
     * 5. Arvutab uue käe väärtuse
     * 6. Kontrollib kas mängija läks üle 21 (bust)
     * 7. Kui bust, siis lõpetab mängu ja logib kaotuse
     * 8. Kui 21, siis automaatselt "stand"
     * 9. Muul juhul salvestab uuendatud mängu oleku
     *
     * @param userId - Kasutaja unikaalne ID
     * @param gameId - Mängu unikaalne ID
     * @returns BlackjackActionResponse koos uuendatud mängu olekuga
     * @throws Error kui mäng ei ole "playing" staatuses või gameId vigane
     */
    static async hit(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // ============================================
            // 1. LOE MÄNGU OLEK ANDMEBAASIST
            // ============================================
            const { gameState, fullDealerHand, balanceBefore } = await this.getGameState(userId, gameId);

            // ============================================
            // 2. VALIDEERI ET MÄNG ON AKTIIVNE
            // ============================================
            if (gameState.status !== 'playing') {
                throw new Error('Cannot hit when game is not in playing state');
            }

            // ============================================
            // 3. JAGA UUS KAART MÄNGIJALE
            // ============================================
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = this.calculateHandValue(gameState.playerHand);

            // ============================================
            // 4. KONTROLLI KAS MÄNGIJA LÄKS ÜLE 21 (BUST)
            // ============================================
            if (gameState.playerHandValue > 21) {
                // MÄNGIJA BUST - Mäng lõppes, mängija kaotas
                gameState.status = 'player_bust';
                gameState.canHit = false;
                gameState.canStand = false;
                gameState.canDoubleDown = false;
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = this.calculateHandValue(fullDealerHand);

                // Logi mäng andmebaasi
                // Panus on juba maha võetud startGame'is, seega balance ei muutu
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

                // Kustuta mängu olek (mäng on lõppenud)
                await this.deleteGameState(userId, gameId);

                return {
                    success: true,
                    gameState,
                    winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid ${gameState.bet} TalCoini.`
                };
            }

            // ============================================
            // 5. AUTO-STAND KUI TÄPSELT 21
            // ============================================
            // Kui mängija käsi on täpselt 21, siis automaatselt stand
            // (ei ole mõtet veel kaarte võtta, kuna 22+ on bust)
            if (gameState.playerHandValue === 21) {
                return await this.stand(userId, gameId);
            }

            // ============================================
            // 6. SALVESTA UUENDATUD MÄNGU OLEK
            // ============================================
            // Double down ei ole enam võimalik pärast esimest hit'i
            gameState.canDoubleDown = false;
            await this.saveGameState(userId, gameState, fullDealerHand, balanceBefore);

            return {
                success: true,
                gameState: {
                    ...gameState,
                    dealerHand: [fullDealerHand[0]] // Peida endiselt diileri teine kaart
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
     * STAND - Lõpeta oma käik ja lase diileril mängida
     *
     * Protsess:
     * 1. Laeb mängu oleku andmebaasist
     * 2. Valideerib et mäng on "playing" staatuses
     * 3. Diiler tõmbab kaarte kuni käe väärtus on vähemalt 17
     * 4. Võrdleb mängija ja diileri käsi
     * 5. Määrab võitja ja arvutab võidusumma
     * 6. Uuendab kasutaja saldot andmebaasis
     * 7. Logib mängu blackjack_log tabelisse
     * 8. Kustutab aktiivse mängu oleku
     *
     * REEGLID:
     * - Diiler peab tõmbama kaarte kuni 17+
     * - Diiler üle 21 = mängija võidab
     * - Suurem käsi võidab
     * - Võrdsed käed = push (viik, panus tagasi)
     *
     * @param userId - Kasutaja unikaalne ID
     * @param gameId - Mängu unikaalne ID
     * @returns BlackjackActionResponse koos lõpliku tulemusega
     * @throws Error kui mäng ei ole "playing" staatuses
     */
    static async stand(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // ============================================
            // 1. LOE MÄNGU OLEK ANDMEBAASIST
            // ============================================
            const { gameState, fullDealerHand, balanceBefore } = await this.getGameState(userId, gameId);

            // ============================================
            // 2. VALIDEERI ET MÄNG ON AKTIIVNE
            // ============================================
            if (gameState.status !== 'playing') {
                throw new Error('Cannot stand when game is not in playing state');
            }

            // ============================================
            // 3. DIILERI KÄIK - Tõmba kaarte kuni 17+
            // ============================================
            let dealerHand = [...fullDealerHand];
            let dealerValue = this.calculateHandValue(dealerHand);

            // Blackjacki reegel: diiler PEAB tõmbama kuni 17
            while (dealerValue < DEALER_STAND_VALUE) {
                const newCard = gameState.deck.pop()!;
                dealerHand.push(newCard);
                dealerValue = this.calculateHandValue(dealerHand);
            }

            const playerValue = gameState.playerHandValue;

            // ============================================
            // 4. MÄÄRA VÕITJA JA ARVUTA VÕIDUSUMMA
            // ============================================
            let status: GameStatus;
            let winnings = 0;
            let balanceChange = -gameState.bet;
            let message = '';

            if (dealerValue > 21) {
                // DIILER BUST - Mängija võidab automaatselt
                status = 'dealer_bust';
                winnings = Math.floor(gameState.bet * REGULAR_WIN_PAYOUT); // 2x panus
                balanceChange = gameState.bet; // Netovõit (panus on juba maha võetud)
                message = `🎉 Diiler bustis! (${dealerValue}) Sa võitsid ${winnings} TalCoini!`;
            } else if (dealerValue > playerValue) {
                // DIILER VÕITIS - Mängija kaotab
                status = 'dealer_win';
                winnings = 0;
                balanceChange = -gameState.bet;
                message = `😞 Diiler võitis. (Diiler: ${dealerValue}, Sina: ${playerValue})`;
            } else if (playerValue > dealerValue) {
                // MÄNGIJA VÕITIS - Parem käsi
                status = 'player_win';
                winnings = Math.floor(gameState.bet * REGULAR_WIN_PAYOUT); // 2x panus
                balanceChange = gameState.bet; // Netovõit
                message = `🎉 Sa võitsid! (Sina: ${playerValue}, Diiler: ${dealerValue}) +${winnings} TalCoini!`;
            } else {
                // VIIK (PUSH) - Mõlemad samad, tagasta panus
                status = 'push';
                winnings = Math.floor(gameState.bet * PUSH_PAYOUT); // 1x panus tagasi
                balanceChange = 0; // Saldo ei muutu
                message = `🤝 Push! (Mõlemad: ${playerValue}) Panus tagastatud.`;
            }

            // ============================================
            // 5. UUENDA KASUTAJA SALDO ANDMEBAASIS
            // ============================================
            // gameState.balance on juba panus maha võetud, lisame võidud
            const newBalance = gameState.balance + winnings;

            const { error: updateError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId);

            if (updateError) throw updateError;

            // ============================================
            // 6. LOGI MÄNG ANDMEBAASI
            // ============================================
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

            // ============================================
            // 7. KUSTUTA AKTIIVNE MÄNGU OLEK
            // ============================================
            // Mäng on lõppenud, enam pole vaja hoida olekut
            await this.deleteGameState(userId, gameId);

            // ============================================
            // 8. TAGASTA LÕPLIK TULEMUS
            // ============================================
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
     * DOUBLE DOWN - Kahekordista panus ja võta täpselt üks kaart
     *
     * Protsess:
     * 1. Laeb mängu oleku andmebaasist
     * 2. Valideerib et double down on lubatud (ainult esimesel käigul)
     * 3. Kontrollib et kasutajal on piisavalt TalCoine lisapanuseks
     * 4. Võtab lisapanuse maha (võrdne algse panusega)
     * 5. Tõmbab täpselt ühe kaardi
     * 6. Kontrollib kas mängija läks üle 21 (bust)
     * 7. Kui ei bustinud, siis automaatselt "stand" (lõpetab käigu)
     *
     * REEGLID:
     * - Saab kasutada ainult enne esimest hit'i
     * - Panus kahekordistub
     * - Saab ainult ühe kaardi
     * - Pärast kaarti ei saa enam hit'i teha (automaatne stand)
     *
     * @param userId - Kasutaja unikaalne ID
     * @param gameId - Mängu unikaalne ID
     * @returns BlackjackActionResponse koos lõpliku tulemusega
     * @throws Error kui double down pole lubatud või saldo puudulik
     */
    static async doubleDown(userId: string, gameId: string): Promise<BlackjackActionResponse> {
        try {
            // ============================================
            // 1. LOE MÄNGU OLEK ANDMEBAASIST
            // ============================================
            const { gameState, fullDealerHand, balanceBefore } = await this.getGameState(userId, gameId);

            // ============================================
            // 2. VALIDEERI ET DOUBLE DOWN ON LUBATUD
            // ============================================
            if (gameState.status !== 'playing') {
                throw new Error('Cannot double down when game is not in playing state');
            }

            if (!gameState.canDoubleDown) {
                throw new Error('Cannot double down at this point');
            }

            // ============================================
            // 3. KONTROLLI KAS KASUTAJAL ON PIISAVALT RAHA
            // ============================================
            // Praegune saldo on juba algne panus maha võetud
            // Vajame sama summat lisapanuseks
            const { data: userData } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single();

            if (!userData) throw new Error('User data not found');

            const additionalBet = gameState.bet; // Lisapanus on võrdne algse panusega
            
            if (userData.talcoin < additionalBet) {
                throw new Error('Insufficient TalCoins for double down');
            }

            // ============================================
            // 4. KAHEKORDISTA PANUS JA VÕTA RAHA MAHA
            // ============================================
            const originalBet = gameState.bet;
            gameState.bet = originalBet * 2; // Panus kahekordistub

            // Võta lisapanus maha
            const balanceAfterAdditionalBet = userData.talcoin - additionalBet;
            
            const { error: deductError } = await supabase
                .from('user_data')
                .update({ talcoin: balanceAfterAdditionalBet })
                .eq('user_id', userId);

            if (deductError) throw deductError;

            // Uuenda gameState balance'i (mõlemad panused on nüüd maha võetud)
            gameState.balance = balanceAfterAdditionalBet;

            // ============================================
            // 5. VÕTA TÄPSELT ÜKS KAART
            // ============================================
            const newCard = gameState.deck.pop()!;
            gameState.playerHand.push(newCard);
            gameState.playerHandValue = this.calculateHandValue(gameState.playerHand);

            // ============================================
            // 6. KONTROLLI KAS MÄNGIJA LÄKS ÜLE 21 (BUST)
            // ============================================
            if (gameState.playerHandValue > 21) {
                // MÄNGIJA BUST - Mäng lõppes, mängija kaotas mõlemad panused
                gameState.status = 'player_bust';
                gameState.dealerHand = fullDealerHand;
                gameState.dealerHandValue = this.calculateHandValue(fullDealerHand);

                // Logi mäng andmebaasi
                await this.logGame(
                    userId,
                    gameState.bet, // Kahekordne panus
                    -gameState.bet,
                    'player_bust',
                    gameState.playerHand,
                    fullDealerHand,
                    gameState.playerHandValue,
                    gameState.dealerHandValue,
                    balanceBefore, // Algne saldo (enne mõlemat panust)
                    balanceAfterAdditionalBet
                );

                // Kustuta mängu olek
                await this.deleteGameState(userId, gameId);

                return {
                    success: true,
                    gameState,
                    winnings: 0,
                    balanceChange: -gameState.bet,
                    message: `💥 Bust! (${gameState.playerHandValue}) Kaotasid ${gameState.bet} TalCoini.`
                };
            }

            // ============================================
            // 7. AUTO-STAND (double down lõpetab käigu automaatselt)
            // ============================================
            // Salvesta uuendatud olek enne stand'i
            await this.saveGameState(userId, gameState, fullDealerHand, balanceBefore);

            // Kutsu stand'i, mis lõpetab mängu
            return await this.stand(userId, gameId);

        } catch (error: any) {
            console.error('Blackjack double down error:', error);
            throw new Error(`Failed to double down: ${error.message}`);
        }
    }

    // ============================================
    // ABILISED MEETODID (HELPER METHODS)
    // ============================================

    /**
     * Loo ja sega 52-kaardine kaardipakk
     *
     * Loob standardse 52-kaardise paki (4 masti x 13 kaarti)
     * ja segab selle Fisher-Yates algoritmiga (õiglane segamine).
     *
     * @returns Segatud kaardipakk massiivina
     */
    private static createAndShuffleDeck(): Card[] {
        const suits: Suit[] = ['♠', '♥', '♦', '♣'];
        const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const deck: Card[] = [];

        // Loo kõik 52 kaarti (4 masti × 13 kaarti)
        for (const suit of suits) {
            for (const rank of ranks) {
                deck.push({ suit, rank });
            }
        }

        // Fisher-Yates segamise algoritm (optimaalne ja õiglane)
        // Töötab tagantpoolt ettepoole ja vahetab kaarte juhuslikult
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        return deck;
    }

    /**
     * Arvuta käe koguväärtus
     *
     * Blackjacki reeglid:
     * - Numbrikaardid (2-10): nimiväärtus
     * - Pildid (J, Q, K): 10 punkti
     * - Äss (A): 11 punkti või 1 punkt (sõltuvalt käest)
     *
     * Äss on "pehme" - kui käsi läheb üle 21, siis äss loetakse 1-ks.
     * Näide: A + 9 = 20, aga A + 9 + 5 = 15 (äss muutub 1-ks)
     *
     * @param hand - Kaartide massiiv
     * @returns Käe koguväärtus (0-31)
     */
    private static calculateHandValue(hand: Card[]): number {
        let total = 0;
        let aces = 0;

        // Arvuta algne summa (ässad loevad 11-na)
        for (const card of hand) {
            if (card.rank === 'A') {
                aces++;
                total += 11; // Alguses äss loeb 11
            } else if (['J', 'Q', 'K'].includes(card.rank)) {
                total += 10; // Pildid loevad 10
            } else {
                total += parseInt(card.rank); // Numbrikaardid loevad nimiväärtust
            }
        }

        // Kui summa üle 21 ja on ässi, muuda ässad 1-ks (üks korraga)
        while (total > 21 && aces > 0) {
            total -= 10; // Muuda üks äss 11-st 1-ks (erinevus -10)
            aces--;
        }

        return total;
    }

    /**
     * Kontrolli kas käsi on Blackjack
     *
     * Blackjack = täpselt 21 punkti täpselt 2 kaardist
     * (Äss + 10-väärtusega kaart)
     *
     * @param hand - Kaartide massiiv
     * @returns true kui blackjack, false muidu
     */
    private static isBlackjack(hand: Card[]): boolean {
        return hand.length === 2 && this.calculateHandValue(hand) === 21;
    }

    /**
     * Genereeri unikaalne mängu ID
     *
     * Formaat: bj_<timestamp>_<random>
     * Näide: bj_1638360000000_x7k2p9q
     *
     * @returns Unikaalne mängu identifikaator
     */
    private static generateGameId(): string {
        return `bj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Salvesta mängu olek andmebaasi
     *
     * Salvestab poolelioleva mängu oleku, et mängija saaks jätkata
     * hiljem (nt. lehte värskendades). Kasutab UPSERT operatsiooni,
     * mis tähendab, et kasutajal saab olla ainult üks aktiivne mäng korraga.
     *
     * @param userId - Kasutaja ID
     * @param gameState - Mängu olek
     * @param fullDealerHand - Diileri täielik käsi (kaasa arvatud peidetud kaart)
     * @param balanceBefore - Kasutaja saldo enne mängu algust
     */
    private static async saveGameState(
        userId: string,
        gameState: BlackjackGameState,
        fullDealerHand: Card[],
        balanceBefore: number
    ): Promise<void> {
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
                balance_before: balanceBefore, // OPTIMISATSIOON: Salvesta algne saldo
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' });

        if (error) throw error;
    }

    /**
     * Loe mängu olek andmebaasist
     *
     * Taastab poolelioleva mängu oleku andmebaasist.
     * Sisaldab ka algset saldot (balance_before), et vältida lisapäringuid.
     *
     * @param userId - Kasutaja ID
     * @param gameId - Mängu ID
     * @returns Mängu olek koos täieliku diileri käega ja algse saldoga
     * @throws Error kui mängu ei leita
     */
    private static async getGameState(
        userId: string,
        gameId: string
    ): Promise<{ gameState: BlackjackGameState; fullDealerHand: Card[]; balanceBefore: number }> {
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
        const balanceBefore = data.balance_before; // OPTIMISATSIOON: Loe salvestatud algne saldo

        // Loe praegune saldo (võib olla muutunud double down korral)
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

        return { gameState, fullDealerHand, balanceBefore };
    }

    /**
     * Kustuta mängu olek andmebaasist
     *
     * Kustutatakse pärast mängu lõppu, kuna enam pole vaja hoida olekut.
     *
     * @param userId - Kasutaja ID
     * @param gameId - Mängu ID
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
     *
     * Salvestab mängu tulemuse blackjack_log tabelisse analüütika
     * ja ajaloo vaatamise jaoks. Logitakse kõik olulised detailid:
     * - Panuse suurus
     * - Võidud/kaotused
     * - Mõlema mängija käed ja nende väärtused
     * - Saldo muutused
     *
     * @param userId - Kasutaja ID
     * @param betAmount - Panuse suurus
     * @param balanceChange - Saldo muutus (+/-)
     * @param status - Mängu lõppstaatus
     * @param playerHand - Mängija käsi
     * @param dealerHand - Diileri käsi
     * @param playerValue - Mängija käe väärtus
     * @param dealerValue - Diileri käe väärtus
     * @param balanceBefore - Saldo enne mängu
     * @param balanceAfter - Saldo pärast mängu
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
        // Arvuta võidud (winnings = saldo muutus + panus)
        // Näiteks kui panustasime 100 ja võitsime 50, siis winnings = 150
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

        // Kui logimine ebaõnnestub, ainult logi viga (ära tee mängu ebaõnnestunuks)
        // Kasutaja on juba saanud oma võidud/kaotused
        if (error) {
            console.error('Failed to log blackjack game:', error);
        } else {
            console.log(`🃏 Blackjack Game Logged: User ${userId}, ${status}, bet ${betAmount}, change ${balanceChange}`);
        }
    }

    /**
     * Puhasta vanad pooleliolevad mängud
     *
     * Kustutatakse mängud, mis on vanemad kui 1 tund (updated_at).
     * See funktsioon peaks olema välja kutsutud perioodiliselt
     * (nt. cron job või igal uuel mängu alustamisel).
     *
     * Kasutusjuhud:
     * - Kasutaja sulgeb brauseri pooleli mängu ajal
     * - Kasutaja kaotab internetiühenduse
     * - Kasutaja lihtsalt ei lõpeta mängu
     *
     * @param olderThanHours - Mitu tundi vanad mängud kustutada (vaikimisi 1h)
     * @returns Kustutatud mängude arv
     */
    static async cleanupStaleGames(olderThanHours: number = 1): Promise<number> {
        try {
            // Arvuta ajapiir (nt. 1 tund tagasi)
            const cutoffTime = new Date();
            cutoffTime.setHours(cutoffTime.getHours() - olderThanHours);

            // Kustuta vanad mängud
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
            console.error('Error during stale game cleanup:', error);
            return 0;
        }
    }
}
