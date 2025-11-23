/**
 * Roulette Game Type Definitions
 */

export interface RouletteLog {
    id?: string
    user_id: string
    bet_amount: number
    bet_type: 'number' | 'color'
    bet_value_number?: number
    bet_value_color?: string
    result_number: number
    result_color: string
    winnings: number
    game_status: 'win' | 'loss'
    balance_before: number
    balance_after: number
    balance_change: number
    played_at?: string
    created_at?: string
}

export interface RouletteGameResponse {
    success: boolean
    result_number: number
    result_color: string
    winnings: number
    newBalance: number
    balanceChange: number
    message: string
    isWin: boolean
}

export interface RouletteStats {
    totalGamesPlayed: number
    totalWins: number
    totalLosses: number
    biggestWin: number
    totalCoinsWon: number
    totalCoinsLost: number
    netProfit: number
}

