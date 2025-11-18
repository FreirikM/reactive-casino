/**
 * Slots API Service
 * 
 * Slots mängu API kutsed
 * Cache haldamine toimub UserDataService kaudu
 */

import { UserDataService } from './userData.service'

export interface SlotsStats {
    totalGamesPlayed: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

export interface SlotsGameResponse {
    reels: string[]
    winnings: number
    newBalance: number
    message: string
    winType: 'loss' | 'small' | 'medium' | 'big' | 'mega'
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/slots`

// Loo autentimise päised
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    }
}

/**
 * Slots API teenused
 */
export class SlotsApiService {
    
    // Hangi slots statistika
    static async getStats(): Promise<SlotsStats> {
        const response = await fetch(`${API_BASE_URL}/stats`, {
            method: 'GET',
            headers: getAuthHeaders()
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to fetch statistics')
        }

        return await response.json()
    }

    // Mängi slots mängu
    static async play(betAmount: number): Promise<SlotsGameResponse> {
        if (betAmount <= 0) {
            throw new Error('Bet amount must be positive')
        }

        const response = await fetch(`${API_BASE_URL}/play`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ betAmount })
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to play slots game')
        }

        const data = await response.json()

        // Uuenda saldot
        if (data.newBalance !== undefined) {
            UserDataService.updateTalCoin(data.newBalance)
        }

        return data
    }
}

