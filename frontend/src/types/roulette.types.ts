/**
 * Roulette Game Type Definitions (Frontend)
 */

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

export interface RoulettePlayRequest {
    betAmount: number
    betType: 'number' | 'color'
    betValueNumber?: number
    betValueColor?: string
}

