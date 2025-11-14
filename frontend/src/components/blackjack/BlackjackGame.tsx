import React, { useState, useEffect } from 'react';
import { TalcoinApiService, getCachedTalCoin } from "@/services/talcoin.service";

// Card types
type Suit = '♠' | '♥' | '♦' | '♣';
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

interface Card {
    suit: Suit;
    rank: Rank;
    hidden?: boolean;
}

type GameStatus = 'betting' | 'playing' | 'dealer' | 'ended';

const BlackjackGame = () => {
    const [deck, setDeck] = useState<Card[]>([]);
    const [dealerHand, setDealerHand] = useState<Card[]>([]);
    const [playerHand, setPlayerHand] = useState<Card[]>([]);
    const [gameStatus, setGameStatus] = useState<GameStatus>('betting');
    const [message, setMessage] = useState('Vali panus alustamiseks');
    const [balance, setBalance] = useState(1000);
    const [bet, setBet] = useState<number>(0);

    // Create and shuffle deck
    const createDeck = (): Card[] => {
        const suits: Suit[] = ['♠', '♥', '♦', '♣'];
        const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const newDeck: Card[] = [];

        for (let i = 0; i < 6; i++) { // 6 decks
            for (const suit of suits) {
                for (const rank of ranks) {
                    newDeck.push({ suit, rank });
                }
            }
        }

        // Shuffle
        for (let i = newDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
        }

        return newDeck;
    };

    useEffect(() => {
        setDeck(createDeck());
    }, []);

    // Calculate hand value
    const calculateHandValue = (hand: Card[]): number => {
        let value = 0;
        let aces = 0;

        hand.forEach(card => {
            if (card.hidden) return;

            if (card.rank === 'A') {
                aces += 1;
                value += 11;
            } else if (['J', 'Q', 'K'].includes(card.rank)) {
                value += 10;
            } else {
                value += parseInt(card.rank);
            }
        });

        while (value > 21 && aces > 0) {
            value -= 10;
            aces -= 1;
        }

        return value;
    };

    // Handle bet selection
    const handleBet = (amount: number) => {
        if (gameStatus === 'betting') {
            if (amount > balance) {
                setMessage('Ebapiisav saldo!');
                return;
            }
            setBet(amount);
            setMessage(`Panus: $${amount} - Vajuta "Alusta mängu"`);
        }
    };

    // Deal initial cards
    const dealCards = () => {
        if (bet <= 0) {
            setMessage('Palun vali panus!');
            return;
        }

        if (bet > balance) {
            setMessage('Ebapiisav saldo!');
            return;
        }

        const newDeck = [...deck];
        const newPlayerHand = [newDeck.pop()!, newDeck.pop()!];
        const newDealerHand = [newDeck.pop()!, { ...newDeck.pop()!, hidden: true }];

        setDeck(newDeck);
        setPlayerHand(newPlayerHand);
        setDealerHand(newDealerHand);
        setGameStatus('playing');
        setMessage('Sinu kord');

        // Check for blackjack
        if (calculateHandValue(newPlayerHand) === 21) {
            setTimeout(() => finishGame(newPlayerHand, newDealerHand, newDeck), 500);
        }
    };

    // Hit
    const hit = () => {
        const newDeck = [...deck];
        const newPlayerHand = [...playerHand, newDeck.pop()!];

        setDeck(newDeck);
        setPlayerHand(newPlayerHand);

        const playerValue = calculateHandValue(newPlayerHand);
        if (playerValue > 21) {
            setMessage('Bust! Sa kaotasid.');
            endGame('lose');
        } else if (playerValue === 21) {
            stand();
        }
    };

    // Stand
    const stand = () => {
        setGameStatus('dealer');
        setMessage("Diileri kord");

        setTimeout(() => {
            finishGame(playerHand, dealerHand, deck);
        }, 500);
    };

    // Dealer plays
    const finishGame = (pHand: Card[], dHand: Card[], currentDeck: Card[]) => {
        let newDealerHand = dHand.map(card => ({ ...card, hidden: false }));
        let newDeck = [...currentDeck];

        while (calculateHandValue(newDealerHand) < 17) {
            newDealerHand.push(newDeck.pop()!);
        }

        setDealerHand(newDealerHand);
        setDeck(newDeck);

        const playerValue = calculateHandValue(pHand);
        const dealerValue = calculateHandValue(newDealerHand);

        if (dealerValue > 21) {
            setMessage('Diiler läks üle! Sa võitsid!');
            endGame('win');
        } else if (playerValue > dealerValue) {
            setMessage('Sa võitsid!');
            endGame('win');
        } else if (playerValue < dealerValue) {
            setMessage('Diiler võitis!');
            endGame('lose');
        } else {
            setMessage('Viik! Panus tagastatud.');
            endGame('push');
        }
    };

    // End game
    const endGame = (result: 'win' | 'lose' | 'push') => {
        setGameStatus('ended');

        if (result === 'win') {
            const winAmount = calculateHandValue(playerHand) === 21 && playerHand.length === 2
                ? bet * 2.5
                : bet * 2;
            setBalance(balance + winAmount);
        } else if (result === 'push') {
            setBalance(balance + bet);
        } else {
            setBalance(balance - bet);
        }
    };

    // New game
    const newGame = () => {
        if (balance <= 0) {
            setBalance(1000);
            setMessage('Saldo lähtestatud! Vali panus.');
        } else {
            setMessage('Vali panus alustamiseks');
        }

        setPlayerHand([]);
        setDealerHand([]);
        setGameStatus('betting');
        setBet(0);

        if (deck.length < 52) {
            setDeck(createDeck());
        }
    };

    // Render card
    const CardComponent = ({ card }: { card: Card }) => {
        const isRed = card.suit === '♥' || card.suit === '♦';

        if (card.hidden) {
            return (
                <div className="w-16 h-24 bg-blue-900 border-2 border-white rounded-lg flex items-center justify-center">
                    <div className="text-white text-2xl">🂠</div>
                </div>
            );
        }

        return (
            <div className="w-16 h-24 bg-white border-2 border-gray-800 rounded-lg flex flex-col items-center justify-between p-1">
                <div className={`text-xl font-bold ${isRed ? 'text-red-600' : 'text-black'}`}>
                    {card.rank}
                </div>
                <div className={`text-3xl ${isRed ? 'text-red-600' : 'text-black'}`}>
                    {card.suit}
                </div>
                <div className={`text-xl font-bold ${isRed ? 'text-red-600' : 'text-black'}`}>
                    {card.rank}
                </div>
            </div>
        );
    };

    return (
            <div className="flex flex-col items-center justify-center min-h-screen space-y-6 p-4">
                {/* Balance and Message */}
                <div className="text-center space-y-2">
                    <div className="text-yellow-400 text-3xl font-bold">
                        Saldo: ${balance}
                    </div>
                    {bet > 0 && (
                        <div className="text-green-400 text-2xl">
                            Valitud panus: ${bet}
                        </div>
                    )}
                    <div className="text-white text-xl">
                        {message}
                    </div>
                </div>

                {/* Game Board */}
                <div className="w-full max-w-4xl bg-black/70 rounded-lg shadow-lg backdrop-blur-sm p-8">
                    {/* Dealer's Hand */}
                    <div className="mb-12">
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-3xl text-white">Diiler:</h2>
                            <span className="text-2xl text-yellow-400">
                {gameStatus !== 'betting' && calculateHandValue(dealerHand)}
              </span>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {dealerHand.map((card, idx) => (
                                <CardComponent key={idx} card={card} />
                            ))}
                        </div>
                    </div>

                    {/* Player's Hand */}
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-3xl text-white">Sina:</h2>
                            <span className="text-2xl text-yellow-400">
                {gameStatus !== 'betting' && calculateHandValue(playerHand)}
              </span>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {playerHand.map((card, idx) => (
                                <CardComponent key={idx} card={card} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Betting Controls */}
                {gameStatus === 'betting' && (
                    <div className="flex flex-col items-center gap-2 mt-4 sm:mt-6 md:mt-8 w-full px-2">
                        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                            {[5, 10, 20, 50, 100, 1000].map((amount) => (
                                <button
                                    key={amount}
                                    onClick={() => handleBet(amount)}
                                    disabled={amount > balance}
                                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border-2 text-sm sm:text-base md:text-lg font-semibold transition-all ${
                                        bet === amount
                                            ? "bg-yellow-400 text-black border-yellow-500"
                                            : amount > balance
                                                ? "bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed opacity-50"
                                                : "bg-black/50 text-yellow-400 border-yellow-500 hover:bg-yellow-400 hover:text-black"
                                    }`}
                                >
                                    ${amount}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={dealCards}
                            disabled={bet === 0}
                            className={`mt-4 px-8 py-3 rounded-lg text-xl font-bold transition-all ${
                                bet === 0
                                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                                    : "bg-green-600 hover:bg-green-700 text-white"
                            }`}
                        >
                            Alusta mängu
                        </button>
                    </div>
                )}

                {/* Game Controls */}
                <div className="flex justify-center gap-4 flex-wrap">
                    {gameStatus === 'playing' && (
                        <>
                            <button
                                onClick={hit}
                                className="bg-yellow-500 hover:bg-yellow-600 text-black text-2xl px-12 py-4 rounded-lg font-bold"
                            >
                                Hit
                            </button>
                            <button
                                onClick={stand}
                                className="bg-red-600 hover:bg-red-700 text-white text-2xl px-12 py-4 rounded-lg font-bold"
                            >
                                Stand
                            </button>
                        </>
                    )}

                    {gameStatus === 'ended' && (
                        <button
                            onClick={newGame}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-2xl px-12 py-4 rounded-lg font-bold"
                        >
                            Uus mäng
                        </button>
                    )}
                </div>
            </div>
    )
}

export default BlackjackGame