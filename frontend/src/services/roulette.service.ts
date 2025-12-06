/**
 * Roulette API Service
 * 
 * Haldab kõiki API päringuid roulette mängu jaoks.
 * Uuendab kasutaja cache'i pärast iga mängu.
 */

import type { RouletteGameResponse, RouletteStats, RoulettePlayRequest } from '@/types/roulette.types'
import { UserDataService } from './userData.service'

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/roulette`

// Loo autentimise päised
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    }
}

export class RouletteApiService {
    /**
     * Mängi roulette mängu
     * Uuendab TalCoin saldot ja mängu statistikat cache'is
     */
    static async playGame(request: RoulettePlayRequest): Promise<RouletteGameResponse> {
        const response = await fetch(`${API_BASE_URL}/play`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(request)
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.message || 'Failed to play roulette game')
        }

        const data = await response.json()

        // NOTE: TalCoin balance is NOT updated here on purpose.
        // The RouletteGame component handles balance update AFTER the wheel animation completes (4 seconds).
        // This prevents the balance from updating before the user sees the result.

        // Uuenda roulette mängu statistikat cache'is
        const currentData = UserDataService.getCurrentData()
        if (currentData) {
            const currentStats = currentData.gameStats.roulette
            const isWin = data.isWin === true
            const netWin = isWin ? (data.winnings - request.betAmount) : 0

            UserDataService.updateGameStats('roulette', {
                totalGames: currentStats.totalGames + 1,
                totalWins: currentStats.totalWins + (isWin ? 1 : 0),
                biggestWin: Math.max(currentStats.biggestWin, data.winnings || 0),
                totalCoinsWon: currentStats.totalCoinsWon + netWin
            })
        }

        return data
    }

    /**
     * Loe kasutaja roulette statistika
     */
    static async getStats(): Promise<RouletteStats> {
        const response = await fetch(`${API_BASE_URL}/stats`, {
            method: 'GET',
            headers: getAuthHeaders()
        })

        if (!response.ok) {
            throw new Error('Failed to fetch roulette statistics')
        }

        return response.json()
    }
}