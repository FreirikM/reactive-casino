/**
 * Roulette API Service
 * 
 * Haldab kõiki API päringuid roulette mängu jaoks.
 * Cache haldamine toimub UserDataService kaudu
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

        // Uuenda saldot
        if (data.newBalance !== undefined) {
            UserDataService.updateTalCoin(data.newBalance)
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

