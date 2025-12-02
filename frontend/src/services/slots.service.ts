/**
 * Slots API Service
 * 
 * Slots mängu API kutsed.
 * Uuendab kasutaja cache'i (TalCoin + statistika) pärast iga mängu.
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
    betAmount: number
    newBalance: number
    balanceChange: number
    message: string
    winType: 'loss' | 'win' | 'big_win' | 'jackpot'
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
    
    // Hangi slots statistika (cache'ist)
    static getStats(): SlotsStats {
        const userData = UserDataService.getCurrentData()
        if (!userData) {
            return {
                totalGamesPlayed: 0,
                totalWins: 0,
                biggestWin: 0,
                totalCoinsWon: 0
            }
        }
        
        const stats = userData.gameStats.slots
        return {
            totalGamesPlayed: stats.totalGames,
            totalWins: stats.totalWins,
            biggestWin: stats.biggestWin,
            totalCoinsWon: stats.totalCoinsWon
        }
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

        // Uuenda TalCoin saldot cache'is
        if (data.newBalance !== undefined) {
            UserDataService.updateTalCoin(data.newBalance)
        }

        // Uuenda slots mängu statistikat cache'is
        const currentData = UserDataService.getCurrentData()
        if (currentData) {
            const currentStats = currentData.gameStats.slots
            const isWin = data.winType !== 'loss'
            // Neto võit = võidusumma - panus (kui positiivne)
            const netWin = isWin ? (data.winnings - betAmount) : 0

            UserDataService.updateGameStats('slots', {
                totalGames: currentStats.totalGames + 1,
                totalWins: currentStats.totalWins + (isWin ? 1 : 0),
                biggestWin: Math.max(currentStats.biggestWin, data.winnings || 0),
                totalCoinsWon: currentStats.totalCoinsWon + (netWin > 0 ? netWin : 0)
            })
        }

        return data
    }
}
