import express from 'express';
import { authenticateUser } from '../middleware/auth';
import { BlackjackService } from "../services/blackjack.service";

const router = express.Router();

/**
 * POST /api/blackjack/start
 *
 * Alusta uut Blackjack mängu
 *
 * Request body: { betAmount: number }
 *
 * Response: {
 *   success: true,
 *   gameState: { ... },
 *   message: "Mäng käib! Hit või Stand?"
 * }
 */
router.post('/start', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { betAmount } = req.body;

        // Valideeri panus
        if (typeof betAmount !== 'number') {
            return res.status(400).json({
                error: 'Invalid bet amount',
                message: 'Bet amount must be a number'
            });
        }

        // Alusta mängu
        const result = await BlackjackService.startGame(userId, betAmount);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack start error:', error);

        if (error.message === 'Insufficient TalCoins for this bet') {
            return res.status(400).json({
                error: 'Insufficient balance',
                message: error.message
            });
        }

        res.status(500).json({
            error: 'Failed to start blackjack game',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/hit
 *
 * Võta veel üks kaart
 *
 * Request body: { gameId: string }
 */
router.post('/hit', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { gameId } = req.body;

        if (!gameId) {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required'
            });
        }

        const result = await BlackjackService.hit(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack hit error:', error);

        res.status(500).json({
            error: 'Failed to hit',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/stand
 *
 * Lõpeta oma käik ja vaata tulemust
 *
 * Request body: { gameId: string }
 */
router.post('/stand', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { gameId } = req.body;

        if (!gameId) {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required'
            });
        }

        const result = await BlackjackService.stand(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack stand error:', error);

        res.status(500).json({
            error: 'Failed to stand',
            message: error.message
        });
    }
});

/**
 * POST /api/blackjack/double
 *
 * Kahekordista panus ja võta üks kaart
 *
 * Request body: { gameId: string }
 */
router.post('/double', authenticateUser, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { gameId } = req.body;

        if (!gameId) {
            return res.status(400).json({
                error: 'Invalid request',
                message: 'Game ID is required'
            });
        }

        const result = await BlackjackService.doubleDown(userId, gameId);

        res.status(200).json(result);
    } catch (error: any) {
        console.error('Blackjack double down error:', error);

        if (error.message === 'Insufficient TalCoins for double down') {
            return res.status(400).json({
                error: 'Insufficient balance',
                message: error.message
            });
        }

        res.status(500).json({
            error: 'Failed to double down',
            message: error.message
        });
    }
});

export default router
