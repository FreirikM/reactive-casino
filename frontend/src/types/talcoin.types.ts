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
}