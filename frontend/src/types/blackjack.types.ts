export type Suit = '♠' | '♥' | '♦' | '♣';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
    suit: Suit;
    rank: Rank;
}

export type GameStatus = 'betting' | 'playing' | 'dealer_turn' | 'player_win' | 'dealer_win' | 'push' | 'player_bust' | 'dealer_bust' | 'player_blackjack' | 'both_blackjack';

export interface BlackjackGameState {
    gameId: string;
    playerHand: Card[];
    dealerHand: Card[];
    playerHandValue: number;
    dealerHandValue: number;
    status: GameStatus;
    bet: number;
    balance: number;
    canHit: boolean;
    canStand: boolean;
    canDoubleDown: boolean;
}

export interface BlackjackGameResponse {
    success: boolean;
    gameState: BlackjackGameState;
    message: string;
}

export interface BlackjackActionResponse {
    success: boolean;
    gameState: BlackjackGameState;
    winnings: number;
    balanceChange: number;
    message: string;
}