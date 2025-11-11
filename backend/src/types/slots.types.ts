/**
 * Slots Game Type Definitions
 */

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

