/**
 * Kasutaja Andmete Tüübid
 * 
 * Defineerib kõik kasutaja andmete struktuurid
 */

// Kasutaja profiil (users tabel)
export interface UserProfile {
    id: string
    username: string
    first_name: string
    last_name: string
    email: string
    phone_number: string | null
    created_at: string
    last_login: string | null
}

// TalCoin andmed
export interface TalCoinData {
    amount: number
    level: number
    totalClicks: number
    clicksToNextLevel: number
}

// Upgrade statistika (kasutame UserUpgradesStats tüüpi upgrade.service'st)
export interface UpgradeStats {
    click_multiplier: number
    auto_clicker_rate: number
    auto_click_speed: number
    luck_boost: number
    level_boost: number
    passive_income_rate: number
}

// Mängu statistika
export interface GameStats {
    totalGames: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

// Kõik mängud
export interface AllGameStats {
    blackjack: GameStats
    slots: GameStats
    roulette: GameStats
}

// Agregeeritud statistika (kõik mängud kokku)
export interface AggregatedStats {
    totalWins: number
    totalCoinsWon: number
    biggestWin: number
    mostPlayedGame: string
}

// UNIFIED USER DATA - See on see üks objekt, mida kasutame kõikjal!
export interface UserData {
    profile: UserProfile
    talcoin: TalCoinData
    upgrades: UpgradeStats
    gameStats: AllGameStats
    aggregatedStats: AggregatedStats  // NEW: Pre-calculated totals
}

