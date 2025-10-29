/**
 * TalCoin Type Definitions
 *
 * Määratleb kõik TalCoin süsteemi andmetüübid
 */

export interface UserData {
    user_id: string
    talcoin: number
    created_at?: string
    updated_at?: string
}

export interface UserTalcoinData {
    user_id: string
    talcoin_level: number
    overall_clicks: number
    created_at?: string
    updated_at?: string
}

export interface TalcoinLevel {
    level: number
    clicks_to_next_level: number
    created_at?: string
}

export interface TalcoinStats {
    coinLevel: number
    clicksToNextLevel: number
    totalClicks: number
    talCoinAmount: number
}

export interface ClickResponse extends TalcoinStats {
    leveledUp: boolean
}