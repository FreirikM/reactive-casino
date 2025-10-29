/**
 * TalCoin API Service
 *
 * Tsentraliseeritud teenus kõigi TalCoin API päringute jaoks
 */

import {TalcoinStats, ClickResponse, InitializeResponse} from '../types/talcoin.types'

const API_BASE_URL = 'http://localhost:4000/api/talcoin'
const TALCOIN_CACHE_KEY = 'talcoin_amount'

/**
 * Get authorization headers with token
 */
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    }
}

/**
 * Update cached TalCoin amount
 */
const updateCache = (amount: number) => {
    localStorage.setItem(TALCOIN_CACHE_KEY, amount.toString())
}

/**
 * Get cached TalCoin amount
 */
export const getCachedTalCoin = (): number => {
    const cached = localStorage.getItem(TALCOIN_CACHE_KEY)
    return cached ? parseInt(cached, 10) : 0
}

export class TalcoinApiService {
    /**
     * Initialize user TalCoin data
     */
    static async initialize(): Promise<InitializeResponse> {
        const response = await fetch(`${API_BASE_URL}/initialize`, {
            method: 'POST',
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            console.error('Initialize error:', errorData)
            throw new Error(errorData.message || 'Failed to initialize TalCoin data')
        }

        return await response.json()
    }

    /**
     * Get user's TalCoin statistics
     */
    static async getStats(): Promise<TalcoinStats> {
        const response = await fetch(`${API_BASE_URL}/stats`, {
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            console.error('Get stats error:', errorData)
            throw new Error(errorData.message || 'Failed to fetch TalCoin stats')
        }

        const data = await response.json()

        // Update cache
        updateCache(data.talCoinAmount)

        return data
    }

    /**
     * Process a coin click
     */
    static async click(): Promise<ClickResponse> {
        // Optimistically update cache immediately
        const currentAmount = getCachedTalCoin()
        updateCache(currentAmount + 1)

        const response = await fetch(`${API_BASE_URL}/click`, {
            method: 'POST',
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            // Revert cache on error
            updateCache(currentAmount)
            const errorData = await response.json()
            console.error('Click error:', errorData)
            throw new Error(errorData.message || 'Failed to process click')
        }

        const data = await response.json()

        // Update cache with server response
        updateCache(data.talCoinAmount)

        return data
    }
}