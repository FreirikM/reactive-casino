/**
 * Edetabeli Teenus
 * 
 * Haldab edetabeli andmete laadimist ja vahemällu salvestamist
 * Vahemälu kehtib 1 tund
 */

export interface LeaderboardEntry {
    id: number | string
    username: string
    biggestWin: number
    totalGamesPlayed: number
    talcoins: number
    positionChange?: number
}

const CACHE_KEY = 'leaderboardData'
const CACHE_TIMESTAMP_KEY = 'leaderboardData_timestamp'
const CACHE_TTL = 60 * 60 * 1000 // 1 tund

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export class LeaderboardService {
    private static cache: LeaderboardEntry[] | null = null
    private static cacheTimestamp: number = 0

    private static getAuthHeaders(): HeadersInit {
        const token = localStorage.getItem('access_token')
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
    }

    private static isCacheExpired(): boolean {
        if (this.cacheTimestamp === 0) return true
        return Date.now() - this.cacheTimestamp > CACHE_TTL
    }

    // Lae vahemälu localStorage'st
    private static loadCache() {
        if (this.cache) return

        const cachedData = localStorage.getItem(CACHE_KEY)
        const cachedTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY)

        if (cachedData && cachedTimestamp) {
            this.cache = JSON.parse(cachedData)
            this.cacheTimestamp = parseInt(cachedTimestamp, 10)
        }
    }

    // Salvesta andmed vahemällu
    private static saveCache(data: LeaderboardEntry[]) {
        this.cache = data
        this.cacheTimestamp = Date.now()
        localStorage.setItem(CACHE_KEY, JSON.stringify(data))
        localStorage.setItem(CACHE_TIMESTAMP_KEY, this.cacheTimestamp.toString())
    }

    /**
     * Hangi edetabeli andmed
     * @param forceRefresh - Kui true, siis ignoreeri vahemälu ja lae värsked andmed
     */
    static async getLeaderboard(forceRefresh: boolean = false): Promise<LeaderboardEntry[]> {
        // Proovi laadida vahemälust
        this.loadCache()

        if (!forceRefresh && !this.isCacheExpired() && this.cache) {
            console.log('✅ Using cached leaderboard data')
            return this.cache
        }

        console.log('🔄 Fetching leaderboard data from backend...')

        try {
            const response = await fetch(`${API_BASE_URL}/api/stats/leaderboard`, {
                headers: this.getAuthHeaders(),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.message || 'Failed to fetch leaderboard data')
            }

            const result = await response.json()
            const data: LeaderboardEntry[] = result.data

            this.saveCache(data)
            return data
        } catch (error) {
            console.error('Leaderboard fetch error:', error)
            // Kui laadimine ebaõnnestub, tagasta vana vahemälu
            if (this.cache) {
                console.warn('⚠️ Returning stale cache due to fetch error')
                return this.cache
            }
            throw error
        }
    }

    /**
     * Tühjenda vahemälu
     */
    static clearCache() {
        this.cache = null
        this.cacheTimestamp = 0
        localStorage.removeItem(CACHE_KEY)
        localStorage.removeItem(CACHE_TIMESTAMP_KEY)
    }
}
