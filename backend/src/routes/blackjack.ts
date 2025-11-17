/**
 * Blackjack Mängu Teed (Routes)
 *
 * Haldab Blackjack mängu HTTP API endpointid.
 * Kasutab Express.js routereid ja autentimise middleware'i.
 *
 * Endpointid:
 * - POST /api/blackjack/start - Alusta uut mängu
 * - POST /api/blackjack/hit - Võta kaart
 * - POST /api/blackjack/stand - Lõpeta käik
 * - POST /api/blackjack/double - Kahekordista panus
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { BlackjackService } from "../services/blackjack.service.js";

const router = express.Router();

/**
 * GET /api/blackjack/stats
 * 
 * Tagastab kasutaja blackjack mängu statistika
 * 
 * Vastuse näide:
 * {
 *   totalGamesPlayed: 45,
 *   totalWins: 22,
 *   biggestWin: 1000,
 *   totalCoinsWon: 5500
 * }
 */
router.get('/stats', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id;
        const stats = await BlackjackService.getUserStats(userId);
        res.status(200).json(stats);
    } catch (error: any) {
        console.error('Failed to fetch blackjack stats:', error);
        res.status(500).json({
            error: 'Failed to fetch statistics',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/start
 *
 * Alusta uut Blackjack mängu
 *
 * Päringu keha (Request body): { betAmount: number }
 *
 * Turvafunktsioonid:
 * - Valideerib kasutaja autentimist (authenticateUser middleware)
 * - Valideerib et panus on positiivne number
 * - Kontrollib et kasutajal on piisav saldo
 * - Kogu mängu loogika ja kaartide jagamine serveris
 * - Atomaarsed saldo uuendused
 * - Automaatne vanade mängude puhastamine
 *
 * Vastuse näide:
 * {
 *   success: true,
 *   gameState: {
 *     playerHand: [...],
 *     dealerHand: [...],
 *     playerHandValue: 18,
 *     dealerHandValue: 7,
 *     ...
 *   },
 *   message: "Mäng käib! Vali Hit, Stand või Double Down!"
 * }
 */
router.post('/start', authenticateUser, async (req, res) => {
    try {
        // Loe kasutaja ID autentimise middleware'ist
        const userId = req.user!.id;
        
        // Loe panuse summa päringu kehast
        const { betAmount } = req.body;

        // ============================================
        // 1. VALIDEERI PANUSE SUMMAT
        // ============================================
        // Kontrolli kas betAmount on number (mitte string ega undefined)
        if (typeof betAmount !== 'number' || !Number.isFinite(betAmount)) {
            return res.status(400).json({
                error: 'Invalid bet amount',
                message: 'Bet amount must be a valid number'
            });
        }

        if (betAmount <= 0) {
            return res.status(400).json({
                error: 'Invalid bet amount',
                message: 'Bet amount must be positive'
            });
        }

        // Kontrolli maksimaalset panust (vältimaks liiga suuri summasid)
        if (betAmount > 100000) {
            return res.status(400).json({
                error: 'Bet amount too large',
                message: 'Maximum bet is 100,000 TalCoins'
            });
        }

        // ============================================
        // 2. PUHASTA VANAD MÄNGUD (OPTIMISATSIOON)
        // ============================================
        // Igal uuel mängul puhasta vanad pooleliolevad mängud (>1h)
        // See hoiab andmebaasi puhtana ja vältib "kinni jäänud" mänge
        BlackjackService.cleanupStaleGames(1).catch(err => 
            console.error('Stale game cleanup failed:', err)
        );

        // ============================================
        // 3. ALUSTA MÄNGU
        // ============================================
        // Kõik valideerimised ja loogika on BlackjackService'is
        const result = await BlackjackService.startGame(userId, betAmount);

        // ============================================
        // 4. TAGASTA TULEMUS
        // ============================================
        // Status 200 = edukas päring
        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack start error:', error);

        // ============================================
        // 5. KÄSITLE VIGU
        // ============================================
        // Kui kasutajal pole piisavalt raha
        if (error.message.includes('Insufficient TalCoins')) {
            return res.status(400).json({ // Status 400 = vigane päring
                error: 'Insufficient balance',
                message: error.message
            });
        }

        // Muud vead (nt. andmebaasi viga)
        res.status(500).json({ // Status 500 = serveri viga
            error: 'Failed to start blackjack game',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/hit
 *
 * Võta veel üks kaart pooleliolevale mängule
 *
 * Päringu keha (Request body): { gameId: string }
 *
 * Protsess:
 * - Laeb mängu oleku andmebaasist
 * - Jagab ühe kaardi mängijale
 * - Kontrollib kas mängija läks üle 21 (bust)
 * - Kui bust, siis lõpetab mängu automaatselt
 * - Kui 21, siis teeb automaatselt stand'i
 * - Muul juhul salvestab uuendatud oleku ja ootab järgmist käiku
 *
 * Vastuse näide:
 * {
 *   success: true,
 *   gameState: { ... },
 *   winnings: 0,
 *   balanceChange: 0,
 *   message: "Sinu käsi: 19"
 * }
 */
router.post('/hit', authenticateUser, async (req, res) => {
    try {
        // Loe kasutaja ID ja mängu ID
        const userId = req.user!.id;
        const { gameId } = req.body;

        // Valideeri et gameId on olemas
        if (!gameId || typeof gameId !== 'string') {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required and must be a string'
            });
        }

        // Tee hit
        const result = await BlackjackService.hit(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack hit error:', error);

        // Kui mängu ei leita
        if (error.message.includes('Game not found')) {
            return res.status(404).json({
                error: 'Game not found',
                message: 'No active game found with this ID'
            });
        }

        res.status(500).json({
            error: 'Failed to hit',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/stand
 *
 * Lõpeta oma käik ja lase diileril mängida
 *
 * Päringu keha (Request body): { gameId: string }
 *
 * Protsess:
 * - Laeb mängu oleku
 * - Diiler tõmbab kaarte kuni 17+
 * - Võrdleb käsi ja määrab võitja
 * - Uuendab kasutaja saldot
 * - Logib mängu blackjack_log tabelisse
 * - Kustutab aktiivse mängu oleku
 *
 * Vastuse näide:
 * {
 *   success: true,
 *   gameState: { ... },
 *   winnings: 200,
 *   balanceChange: 100,
 *   message: "🎉 Sa võitsid! (Sina: 20, Diiler: 18) +200 TalCoini!"
 * }
 */
router.post('/stand', authenticateUser, async (req, res) => {
    try {
        // Loe kasutaja ID ja mängu ID
        const userId = req.user!.id;
        const { gameId } = req.body;

        // Valideeri et gameId on olemas
        if (!gameId || typeof gameId !== 'string') {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required and must be a string'
            });
        }

        // Tee stand
        const result = await BlackjackService.stand(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack stand error:', error);

        // Kui mängu ei leita
        if (error.message.includes('Game not found')) {
            return res.status(404).json({
                error: 'Game not found',
                message: 'No active game found with this ID'
            });
        }

        res.status(500).json({
            error: 'Failed to stand',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/double
 *
 * Kahekordista panus ja võta täpselt üks kaart
 *
 * Päringu keha (Request body): { gameId: string }
 *
 * REEGLID:
 * - Saab kasutada ainult enne esimest hit'i
 * - Panus kahekordistub (vajab sama summat lisaks)
 * - Saab ainult ühe kaardi
 * - Pärast kaarti tehakse automaatselt stand
 *
 * Protsess:
 * - Kontrollib et double down on lubatud
 * - Kontrollib et kasutajal on piisavalt raha
 * - Võtab lisapanuse maha
 * - Jagab ühe kaardi
 * - Kui bust, lõpetab mängu
 * - Kui ei bust, teeb automaatselt stand'i
 *
 * Vastuse näide:
 * {
 *   success: true,
 *   gameState: { ... },
 *   winnings: 400,
 *   balanceChange: 200,
 *   message: "🎉 Sa võitsid! ..."
 * }
 */
router.post('/double', authenticateUser, async (req, res) => {
    try {
        // Loe kasutaja ID ja mängu ID
        const userId = req.user!.id;
        const { gameId } = req.body;

        // Valideeri et gameId on olemas
        if (!gameId || typeof gameId !== 'string') {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required and must be a string'
            });
        }

        // Tee double down
        const result = await BlackjackService.doubleDown(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack double down error:', error);

        // Kui kasutajal pole piisavalt raha double down'iks
        if (error.message.includes('Insufficient TalCoins')) {
            return res.status(400).json({
                error: 'Insufficient balance',
                message: error.message
            });
        }

        // Kui double down pole selles mänguseisus lubatud
        if (error.message.includes('Cannot double down')) {
            return res.status(400).json({
                error: 'Invalid action',
                message: 'Double down is only available before taking any cards'
            });
        }

        // Kui mängu ei leita
        if (error.message.includes('Game not found')) {
            return res.status(404).json({
                error: 'Game not found',
                message: 'No active game found with this ID'
            });
        }

        res.status(500).json({
            error: 'Failed to double down',
            message: error.message
        });
    }
});

export default router
