/**
 * Blackjack API Service
 * 
 * Blackjack mängu API kutsed
 * Cache haldamine toimub UserDataService kaudu
 */

import type {
    BlackjackGameResponse,
    BlackjackActionResponse
} from '@/types/blackjack.types'
import { UserDataService } from './userData.service'

export interface BlackjackStats {
    totalGamesPlayed: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

export class BlackjackApiService {
    private static API_BASE = `${import.meta.env.VITE_API_URL}/api/blackjack`

    // Loo autentimise päised
    private static getAuthHeaders(): HeadersInit {
        const token = localStorage.getItem('access_token')
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
    }

    // Alusta blackjack mängu
    static async startGame(betAmount: number): Promise<BlackjackGameResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/start`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ betAmount })
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to start game')
            }

            const data = await response.json()

            // Uuenda saldot kui see on vastuses
            if (data.balance !== undefined) {
                UserDataService.updateTalCoin(data.balance)
            }

            return data
        } catch (error: any) {
            console.error('Start game error:', error)
            throw error
        }
    }

    // Võta uus kaart
    static async hit(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/hit`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to hit')
            }

            const data = await response.json()

            // Kui mäng lõppes, uuenda saldot
            if (data.gameOver && data.balance !== undefined) {
                UserDataService.updateTalCoin(data.balance)
            }

            return data
        } catch (error: any) {
            console.error('Hit error:', error)
            throw error
        }
    }

    // Peatu (dealer käib)
    static async stand(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/stand`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to stand')
            }

            const data = await response.json()

            // Stand alati lõpetab mängu, uuenda saldot
            if (data.balance !== undefined) {
                UserDataService.updateTalCoin(data.balance)
            }

            return data
        } catch (error: any) {
            console.error('Stand error:', error)
            throw error
        }
    }

    // Kahekordista panus
    static async doubleDown(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/double`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.message || 'Failed to double down')
            }

            const data = await response.json()

            // Double down alati lõpetab mängu, uuenda saldot
            if (data.balance !== undefined) {
                UserDataService.updateTalCoin(data.balance)
            }

            return data
        } catch (error: any) {
            console.error('Double down error:', error)
            throw error
        }
    }

    // Hangi blackjack statistika (UserDataService'st)
    static getStats(): BlackjackStats {
        const userData = UserDataService.getCurrentData()
        if (!userData) {
            return {
                totalGamesPlayed: 0,
                totalWins: 0,
                biggestWin: 0,
                totalCoinsWon: 0
            }
        }
        
        const stats = userData.gameStats.blackjack
        return {
            totalGamesPlayed: stats.totalGames,
            totalWins: stats.totalWins,
            biggestWin: stats.biggestWin,
            totalCoinsWon: stats.totalCoinsWon
        }
    }
}

export { BlackjackApiService as default }