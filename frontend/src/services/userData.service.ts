/**
 * UserData Service
 * 
 * UNIFIED USER DATA MANAGEMENT
 * Kõik kasutaja andmed ühes kohas, üks cache
 * 
 * Kasutamine:
 * - UserDataService.initialize() - Login ajal
 * - UserDataService.getData() - Andmete lugemine
 * - UserDataService.getTalCoin() - Kiire juurdepääs TalCoin summale
 * - UserDataService.updateTalCoin() - TalCoin summa uuendamine
 */

// Importi tüübid (loome need kohe)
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

export interface TalCoinData {
    amount: number
    level: number
    totalClicks: number
    clicksToNextLevel: number
}

export interface UpgradeStats {
    click_multiplier: number
    auto_clicker_rate: number
    auto_click_speed: number
    luck_boost: number
    level_boost: number
    passive_income_rate: number
}

export interface GameStats {
    totalGames: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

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

// UNIFIED USER DATA - Kõik kasutaja andmed ühes objektis!
export interface UserData {
    profile: UserProfile
    talcoin: TalCoinData
    upgrades: UpgradeStats
    gameStats: AllGameStats
    aggregatedStats: AggregatedStats  // Pre-calculated totals from user_statistics
}

/**
 * API URL
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

/**
 * localStorage võtmed
 */
const USER_DATA_CACHE_KEY = 'userData'
const USER_DATA_TIMESTAMP_KEY = 'userData_timestamp'

/**
 * Cache TTL (Time To Live) - 5 minutit
 * Pärast 5 minutit uuendame andmed serverist
 */
const CACHE_TTL = 5 * 60 * 1000 // 5 min

/**
 * UserDataService - Keskne kasutaja andmete haldur
 */
export class UserDataService {
    // Memory cache (kiireks juurdepääsuks)
    private static cache: UserData | null = null
    private static cacheTimestamp: number = 0

    /**
     * Loo autentimise päised
     */
    private static getAuthHeaders(): HeadersInit {
        const token = localStorage.getItem('access_token')
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
    }

    /**
     * Salvesta cache (localStorage + memory)
     */
    private static saveCache(data: UserData): void {
        this.cache = data
        this.cacheTimestamp = Date.now()
        
        // Salvesta localStorage'sse
        localStorage.setItem(USER_DATA_CACHE_KEY, JSON.stringify(data))
        localStorage.setItem(USER_DATA_TIMESTAMP_KEY, this.cacheTimestamp.toString())
        
        // Dispatch event teistele komponentidele
        window.dispatchEvent(new CustomEvent('user-data-update', { detail: data }))
    }

    /**
     * Loe cache'ist (localStorage või memory)
     */
    private static readCache(): UserData | null {
        // Kontrolli memory cache
        if (this.cache) {
            return this.cache
        }

        // Kontrolli localStorage cache
        const cachedData = localStorage.getItem(USER_DATA_CACHE_KEY)
        const cachedTimestamp = localStorage.getItem(USER_DATA_TIMESTAMP_KEY)

        if (cachedData && cachedTimestamp) {
            this.cache = JSON.parse(cachedData)
            this.cacheTimestamp = parseInt(cachedTimestamp, 10)
            return this.cache
        }

        return null
    }

    /**
     * Kontrolli, kas cache on aegunud
     */
    private static isCacheExpired(): boolean {
        if (this.cacheTimestamp === 0) return true
        return Date.now() - this.cacheTimestamp > CACHE_TTL
    }

    /**
     * Initialize - Fetch all user data from backend
     * KASUTA LOGIN AJAL!
     * 
     * @param forceRefresh - Kas jõuga uuendada isegi kui cache kehtib
     */
    static async initialize(forceRefresh: boolean = false): Promise<UserData> {
        try {
            // Kui cache on kehtiv ja pole forceRefresh, kasuta cache'i
            if (!forceRefresh && !this.isCacheExpired()) {
                const cached = this.readCache()
                if (cached) {
                    console.log('✅ Using cached user data (fresh)')
                    return cached
                }
            }

            console.log('🔄 Fetching fresh user data from backend...')

            // Fetch from backend
            const response = await fetch(`${API_BASE_URL}/api/user/profile-full`, {
                headers: this.getAuthHeaders(),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.message || 'Failed to fetch user data')
            }

            const result = await response.json()
            const userData: UserData = result.data

            // Salvesta cache'sse
            this.saveCache(userData)

            console.log('✅ User data loaded and cached:', userData)
            return userData

        } catch (error: any) {
            console.error('❌ Initialize user data error:', error)
            
            // Kui viga, proovi kasutada vana cache'i
            const cached = this.readCache()
            if (cached) {
                console.log('⚠️ Using stale cache due to error')
                return cached
            }
            
            throw error
        }
    }

    /**
     * Get Data - Tagasta kasutaja andmed (cache'ist või uuenda)
     * 
     * @param forceRefresh - Kas jõuga serverist uuendada
     */
    static async getData(forceRefresh: boolean = false): Promise<UserData> {
        return this.initialize(forceRefresh)
    }

    /**
     * Get Current Data - Tagasta praegused andmed cache'ist (ei tee API päringut)
     * Tagastab null kui cache tühi
     */
    static getCurrentData(): UserData | null {
        return this.readCache()
    }

    /**
     * Get TalCoin Amount - Kiire juurdepääs TalCoin summale
     */
    static getTalCoin(): number {
        const data = this.readCache()
        return data?.talcoin.amount ?? 0
    }

    /**
     * Get Username - Kiire juurdepääs kasutajanimele
     */
    static getUsername(): string {
        const data = this.readCache()
        return data?.profile.username ?? ''
    }

    /**
     * Get Profile - Kiire juurdepääs profiilile
     */
    static getProfile(): UserProfile | null {
        const data = this.readCache()
        return data?.profile ?? null
    }

    /**
     * Update TalCoin - Uuenda TalCoin summa cache'is
     * KASUTA PÄRAST MÄNGU VÕI KLIKI!
     * 
     * @param newAmount - Uus TalCoin summa
     * @param updateOtherFields - Kas uuendada ka teisi välju (level, clicks)
     */
    static updateTalCoin(
        newAmount: number, 
        updateOtherFields?: Partial<TalCoinData>
    ): void {
        const data = this.readCache()
        if (data) {
            // Uuenda TalCoin summa
            data.talcoin.amount = newAmount
            
            // Uuenda teisi välju kui antud
            if (updateOtherFields) {
                data.talcoin = { ...data.talcoin, ...updateOtherFields }
            }
            
            // Salvesta ja dispatchi event
            this.saveCache(data)
            
            console.log(`💰 TalCoin updated: ${newAmount}`)
        }
    }

    /**
     * Update Game Stats - Uuenda mängu statistika cache'is
    * 
    * @param game - Mängu nimi ('blackjack', 'slots' või 'roulette')
    * @param stats - Uus statistika
    */
    static updateGameStats(game: 'blackjack' | 'slots' | 'roulette', stats: Partial<GameStats>): void {
        const data = this.readCache()
        if (data) {
            data.gameStats[game] = { ...data.gameStats[game], ...stats }
            this.saveCache(data)
            console.log(`🎮 ${game} stats updated:`, stats)
        }
    }

    /**
     * Clear Cache - Puhasta cache (logout ajal)
     */
    static clearCache(): void {
        this.cache = null
        this.cacheTimestamp = 0
        localStorage.removeItem(USER_DATA_CACHE_KEY)
        localStorage.removeItem(USER_DATA_TIMESTAMP_KEY)
        
        console.log('🗑️ User data cache cleared')
    }

    /**
     * Refresh - Jõuga uuenda andmed serverist
     */
    static async refresh(): Promise<UserData> {
        return this.initialize(true)
    }
}

/**
 * KASUTAMISE NÄITED:
 * 
 * 1. LOGIN ajal (LoginModal.tsx):
 *    const userData = await UserDataService.initialize()
 * 
 * 2. KOMPONENDIS data laadimine:
 *    const userData = UserDataService.getCurrentData()
 *    const talcoin = UserDataService.getTalCoin()
 * 
 * 3. PÄRAST mängu/kliki:
 *    UserDataService.updateTalCoin(newBalance)
 * 
 * 4. EVENT LISTENER:
 *    window.addEventListener('user-data-update', (e: CustomEvent) => {
 *      const userData = e.detail
 *      setTalCoin(userData.talcoin.amount)
 *    })
 * 
 * 5. LOGOUT ajal:
 *    UserDataService.clearCache()
 */

