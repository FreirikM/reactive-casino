/**
 * Blackjack Mängu Komponent
 *
 * Peamine Blackjack mängu UI komponent.
 * Haldab mängu olekut, kommunikeerib API-ga ja näitab kasutajaliidest.
 *
 * OPTIMISEERINGUD:
 * - Memoized Card components (väldi tarbetuid uuesti renderdamisi)
 * - Konsolideeritud talcoin-update dispatches
 * - Parandatud loading states
 * - Kaartide deal animatsioonid
 * - Responsive kaardi suurused
 */

import { useState, useEffect, useCallback } from 'react';
import { TalcoinApiService, getCachedTalCoin, setCachedTalCoin } from "@/services/talcoin.service";
import { BlackjackApiService } from "@/services/blackjack.service.ts";
import type { BlackjackGameState } from "@/types/blackjack.types";
import { Card, HiddenCard } from "./Card";
import { GiCardAceSpades, GiCardKingHearts } from "react-icons/gi";

// Laadimise tüübid (parendatud UX)
type LoadingAction = 'starting' | 'hitting' | 'standing' | 'doubling' | null;

interface BlackjackGameProps {
    onGameComplete?: () => void;
    onOpenGuide?: () => void;
}

const BlackjackGame = ({ onGameComplete, onOpenGuide }: BlackjackGameProps) => {
    const [gameState, setGameState] = useState<BlackjackGameState | null>(null);
    const [message, setMessage] = useState('Vali panus alustamiseks');
    const [talCoins, setTalCoins] = useState<number>(0);
    const [bet, setBet] = useState<number>(0);
    const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    /**
     * Uuenda saldot ja dispatchi event
     * 
     * Konsolideeritud funktsioon, et vältida korduvat koodi.
     * Uuendab nii lokaalselt kui ka localStorage cache'is.
     */
    const updateBalance = useCallback((newBalance: number) => {
        setTalCoins(newBalance);
        setCachedTalCoin(newBalance); // Uuenda cache, et PageHeader näeks muutust
        window.dispatchEvent(new Event('talcoin-update'));
    }, []);

    /**
     * Laadi kasutaja TalCoini saldo kui komponent laetakse
     * 
     * OPTIM ISATSIOON: Kasuta alguses cached väärtust,
     * siis fetchi värske väärtus taustal.
     */
    useEffect(() => {
        const fetchBalance = async () => {
            try {
                // Kasuta cached väärtust koheseks kuvamiseks
                const cachedBalance = getCachedTalCoin();
                if (cachedBalance > 0) {
                    setTalCoins(cachedBalance);
                }

                // Fetchi värske väärtus taustal
                const stats = await TalcoinApiService.getStats();
                setTalCoins(stats.talCoinAmount);
            } catch (error) {
                console.error("Failed to fetch TalCoin balance:", error);
                setMessage("❌ Viga TalCoin saldo laadimisel");
            }
        };

        fetchBalance();

        // Kuula talcoin-update events teistelt komponentidelt
        const handleTalcoinUpdate = async () => {
            try {
                const stats = await TalcoinApiService.getStats();
                setTalCoins(stats.talCoinAmount);
            } catch (error) {
                console.error("Failed to update TalCoin balance:", error);
            }
        };

        window.addEventListener('talcoin-update', handleTalcoinUpdate);

        return () => window.removeEventListener('talcoin-update', handleTalcoinUpdate);
    }, []);

    const handleBet = (amount: number) => {
        if (!isPlaying) {
            if (amount > talCoins) {
                setMessage('Ebapiisav saldo!');
                return;
            }
            setBet(amount);
            setMessage(`Panus: ${amount} TalCoini - Vajuta "Alusta mängu"`);
        }
    };

    /**
     * Alusta uut mängu
     */
    const startGame = async () => {
        if (bet <= 0) {
            setMessage('Palun vali panus!');
            return;
        }

        if (bet > talCoins) {
            setMessage('Ebapiisav saldo!');
            return;
        }

        setLoadingAction('starting');
        setIsPlaying(true);

        try {
            const response = await BlackjackApiService.startGame(bet);

            if (response.success) {
                setGameState(response.gameState);
                updateBalance(response.gameState.balance);
                setMessage(response.message);
            } else {
                setMessage('❌ Mängu alustamine ebaõnnestus');
                setIsPlaying(false);
            }
        } catch (error: any) {
            console.error('Start game error:', error);
            if (error.message.includes('Insufficient TalCoins')) {
                setMessage('❌ Ebapiisav saldo!');
            } else {
                setMessage('❌ Viga mängu alustamisel');
            }
            setIsPlaying(false);
        } finally {
            setLoadingAction(null);
        }
    };

    /**
     * HIT - Võta veel üks kaart
     */
    const hit = async () => {
        if (!gameState || !gameState.canHit) return;

        setLoadingAction('hitting');

        try {
            const response = await BlackjackApiService.hit(gameState.gameId);

            if (response.success) {
                setGameState(response.gameState);
                setMessage(response.message);

                // Kui mäng lõppes (bust või automaatne stand), uuenda globaalset saldot
                if (!response.gameState.canHit && !response.gameState.canStand) {
                    updateBalance(response.gameState.balance);
                    setIsPlaying(false);
                    onGameComplete?.(); // Uuenda statistikat
                } else {
                    // Kui mäng jätkub, uuenda ainult lokaalselt (ilma event'ita)
                    setTalCoins(response.gameState.balance);
                }
            }
        } catch (error) {
            console.error('Hit error:', error);
            setMessage('❌ Viga kaardi võtmisel');
        } finally {
            setLoadingAction(null);
        }
    };

    /**
     * STAND - Lõpeta oma käik
     */
    const stand = async () => {
        if (!gameState || !gameState.canStand) return;

        setLoadingAction('standing');
        setMessage("Diileri kord...");

        try {
            // Väike viivitus, et mängija näeks, et diiler hakkab mängima
            await new Promise(resolve => setTimeout(resolve, 500));

            const response = await BlackjackApiService.stand(gameState.gameId);

            if (response.success) {
                setGameState(response.gameState);
                updateBalance(response.gameState.balance);
                setMessage(response.message);
                setIsPlaying(false);
                onGameComplete?.(); // Uuenda statistikat
            }
        } catch (error) {
            console.error('Stand error:', error);
            setMessage('❌ Viga mängu lõpetamisel');
        } finally {
            setLoadingAction(null);
        }
    };

    /**
     * DOUBLE DOWN - Kahekordista panus
     */
    const doubleDown = async () => {
        if (!gameState || !gameState.canDoubleDown) return;

        setLoadingAction('doubling');

        try {
            const response = await BlackjackApiService.doubleDown(gameState.gameId);

            if (response.success) {
                setGameState(response.gameState);
                updateBalance(response.gameState.balance);
                setMessage(response.message);
                setIsPlaying(false);
                onGameComplete?.(); // Uuenda statistikat
            }
        } catch (error: any) {
            console.error('Double down error:', error);
            if (error.message.includes('Insufficient TalCoins')) {
                setMessage('❌ Ebapiisav saldo double down jaoks!');
            } else {
                setMessage('❌ Viga double down teostamisel');
            }
        } finally {
            setLoadingAction(null);
        }
    };

    /**
     * Uus mäng - reseti olek
     */
    const newGame = () => {
        setGameState(null);
        setMessage('Vali panus alustamiseks');
        setBet(0);
        setIsPlaying(false);
    };

    // Lae laadimise sõnumid vastavalt tegevusele
    const getLoadingMessage = () => {
        switch (loadingAction) {
            case 'starting':
                return 'Alustan mängu...';
            case 'hitting':
                return 'Võtan kaarti...';
            case 'standing':
                return 'Diileri kord...';
            case 'doubling':
                return 'Kahekordistan panust...';
            default:
                return '';
        }
    };

    const isLoading = loadingAction !== null;

    return (
        <div className="bg-black/10 backdrop-blur-sm border border-white/20 rounded-3xl shadow-2xl p-6 md:p-8 hover:border-yellow-400/40 transition-all w-full">
            {/* Decorative corners */}
            <div className="relative">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-yellow-400/40 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-yellow-400/40 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-yellow-400/40 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-yellow-400/40 rounded-br-xl"></div>

                {/* Title Section */}
                <div className="text-center mb-6 md:mb-8">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-3 flex items-center justify-center gap-4">
                        <GiCardAceSpades className="text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">
                            BLACKJACK
                        </span>
                        <GiCardKingHearts className="text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]" />
                    </h1>
                    <p className="text-gray-300 text-sm md:text-base">
                        Võida diilerit ja teenige suured võidud!
                    </p>
                </div>

                {/* Game Content */}
                <div className="flex flex-col items-center justify-center space-y-6 py-2">
                    {/* Balance and Message */}
                    <div className="text-center space-y-2">
                        <div className="text-yellow-400 text-3xl font-bold">
                            Saldo: {talCoins} TalCoini
                        </div>
                {bet > 0 && !isPlaying && (
                    <div className="text-green-400 text-2xl">
                        Valitud panus: {bet} TalCoini
                    </div>
                )}
                {gameState && (
                    <div className="text-blue-400 text-xl">
                        Praegune panus: {gameState.bet} TalCoini
                    </div>
                )}
                <div className="text-white text-xl font-semibold">
                    {message}
                </div>
            </div>

            {/* Game Board */}
            {gameState && (
                <div className="w-full max-w-4xl bg-black/70 rounded-lg shadow-lg backdrop-blur-sm p-8">
                    {/* Dealer's Hand */}
                    <div className="mb-12">
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-3xl text-white font-bold">Diiler:</h2>
                            <span className="text-2xl text-yellow-400 font-semibold">
                                {gameState.dealerHandValue > 0 ? gameState.dealerHandValue : '?'}
                            </span>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {gameState.dealerHand.map((card, idx) => (
                                <Card key={`dealer-${idx}`} card={card} index={idx} />
                            ))}
                            {gameState.status === 'playing' && gameState.dealerHand.length === 1 && (
                                <HiddenCard index={1} />
                            )}
                        </div>
                    </div>

                    {/* Player's Hand */}
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-3xl text-white font-bold">Sina:</h2>
                            <span className="text-2xl text-yellow-400 font-semibold">
                                {gameState.playerHandValue}
                            </span>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {gameState.playerHand.map((card, idx) => (
                                <Card key={`player-${idx}`} card={card} index={idx} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Betting Controls */}
            {!isPlaying && !gameState && (
                <div className="flex flex-col items-center gap-4 mt-4 w-full px-2">
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                        {[10, 25, 50, 100, 500, 1000].map((amount) => (
                            <button
                                key={amount}
                                onClick={() => handleBet(amount)}
                                disabled={amount > talCoins || isLoading}
                                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border-2 text-sm sm:text-base md:text-lg font-semibold transition-all ${
                                    bet === amount
                                        ? "bg-yellow-400 text-black border-yellow-500"
                                        : amount > talCoins
                                            ? "bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed opacity-50"
                                            : "bg-black/50 text-yellow-400 border-yellow-500 hover:bg-yellow-400 hover:text-black"
                                }`}
                            >
                                {amount}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={startGame}
                        disabled={bet === 0 || isLoading}
                        className={`mt-2 px-8 py-3 rounded-lg text-xl font-bold transition-all ${
                            bet === 0 || isLoading
                                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                : "bg-green-600 hover:bg-green-700 text-white shadow-lg"
                        }`}
                    >
                        {isLoading ? getLoadingMessage() : 'Alusta mängu'}
                    </button>

                    {/* Blackjack Guide Button */}
                    <div className="mt-6 flex justify-center">
                        <button
                            onClick={onOpenGuide}
                            className="text-yellow-400 hover:text-yellow-300 underline text-sm font-medium transition-colors"
                            title="Kuidas mängida Blackjacki"
                        >
                            📖 Blackjack juhend
                        </button>
                    </div>
                </div>
            )}

            {/* Game Controls */}
            <div className="flex justify-center gap-4 flex-wrap">
                {gameState && gameState.status === 'playing' && (
                    <>
                        <button
                            onClick={hit}
                            disabled={!gameState.canHit || isLoading}
                            className={`text-2xl px-12 py-4 rounded-lg font-bold shadow-lg transition-all ${
                                !gameState.canHit || isLoading
                                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                    : "bg-yellow-500 hover:bg-yellow-600 text-black"
                            }`}
                        >
                            {loadingAction === 'hitting' ? 'Võtan...' : 'Hit'}
                        </button>
                        <button
                            onClick={stand}
                            disabled={!gameState.canStand || isLoading}
                            className={`text-2xl px-12 py-4 rounded-lg font-bold shadow-lg transition-all ${
                                !gameState.canStand || isLoading
                                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                    : "bg-red-600 hover:bg-red-700 text-white"
                            }`}
                        >
                            {loadingAction === 'standing' ? 'Ootan...' : 'Stand'}
                        </button>
                        {gameState.canDoubleDown && (
                            <button
                                onClick={doubleDown}
                                disabled={!gameState.canDoubleDown || isLoading}
                                className={`text-2xl px-12 py-4 rounded-lg font-bold shadow-lg transition-all ${
                                    !gameState.canDoubleDown || isLoading
                                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                        : "bg-purple-600 hover:bg-purple-700 text-white"
                                }`}
                            >
                                {loadingAction === 'doubling' ? 'Kahekordistan...' : 'Double Down'}
                            </button>
                        )}
                    </>
                )}

                {gameState && gameState.status !== 'playing' && (
                    <button
                        onClick={newGame}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-2xl px-12 py-4 rounded-lg font-bold shadow-lg"
                    >
                        Uus mäng
                    </button>
                )}
            </div>
                </div>
            </div>
        </div>
    );
};

export default BlackjackGame;