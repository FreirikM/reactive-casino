/**
 * TalCoin Type Definitions for Frontend
 *
 * Vastab backend'i tagastatavate andmete struktuuridele
 */

export interface TalcoinStats {
    coinLevel: number
    clicksToNextLevel: number
    totalClicks: number
    talCoinAmount: number
}

export interface ClickResponse extends TalcoinStats {
    leveledUp: boolean
}

export interface InitializeResponse {
    message: string
    initialized: boolean
    stats?: TalcoinStats  // OPTIMEERITUD: Tagastab ka statistika
}

// Slots types moved to separate file (imported from backend)
export interface SlotsGameResponse {
    success: boolean
    reels: string[]
    betAmount: number
    winnings: number
    winType: 'jackpot' | 'big_win' | 'win' | 'loss'
    balanceChange: number
    newBalance: number
    message: string
}

export interface SlotsLog {
    id?: string
    user_id: string
    bet_amount: number
    winnings: number
    game_status: 'win' | 'loss' | 'jackpot' | 'big_win'
    reels: string[]
    balance_before: number
    balance_after: number
    balance_change: number
    played_at?: string
    play_date?: string
    play_time?: string
    created_at?: string
}