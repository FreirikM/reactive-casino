/**
 * Blackjack API Service
 * 
 * Blackjack mängu API kutsed.
 * Uuendab kasutaja cache'i (TalCoin + statistika) pärast iga mängu lõppu.
 */

import type {
    BlackjackGameResponse,
    BlackjackActionResponse,
    GameStatus
} from '@/types/blackjack.types'
import { UserDataService } from './userData.service'

export interface BlackjackStats {
    totalGamesPlayed: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

// Võidu staatused Blackjackis
const WIN_STATUSES: GameStatus[] = ['player_win', 'dealer_bust', 'player_blackjack']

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

    /**
     * Uuenda mängu statistikat cache'is pärast mängu lõppu
     */
    private static updateStatsAfterGame(status: GameStatus, winnings: number): void {
        const currentData = UserDataService.getCurrentData()
        if (!currentData) return

        const currentStats = currentData.gameStats.blackjack
        const isWin = WIN_STATUSES.includes(status)
        
        // Arvuta neto võit (võidusumma - panus tagastatakse võidu korral)
        // Blackjackis winnings on juba puhas võit (ilma panuseta)
        const netWin = isWin ? winnings : 0

        UserDataService.updateGameStats('blackjack', {
            totalGames: currentStats.totalGames + 1,
            totalWins: currentStats.totalWins + (isWin ? 1 : 0),
            biggestWin: Math.max(currentStats.biggestWin, winnings),
            totalCoinsWon: currentStats.totalCoinsWon + netWin
        })
    }

    /**
     * Kontrolli kas mäng on lõppenud
     */
    private static isGameOver(status: GameStatus): boolean {
        const endStatuses: GameStatus[] = [
            'player_win', 'dealer_win', 'push', 
            'player_bust', 'dealer_bust', 
            'player_blackjack', 'both_blackjack'
        ]
        return endStatuses.includes(status)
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
            if (data.gameState?.balance !== undefined) {
                UserDataService.updateTalCoin(data.gameState.balance)
            }

            // Kui mäng lõppes kohe (blackjack), uuenda statistikat
            if (data.gameState && this.isGameOver(data.gameState.status)) {
                // Blackjacki korral winnings pole otseselt vastuses, arvutame bet'ist
                const status = data.gameState.status
                let winnings = 0
                if (status === 'player_blackjack') {
                    winnings = Math.floor(betAmount * 1.5) // Blackjack maksab 3:2
                } else if (status === 'both_blackjack') {
                    winnings = 0 // Push
                }
                this.updateStatsAfterGame(status, winnings)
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

            // Kui mäng lõppes, uuenda saldot ja statistikat
            if (data.gameState && this.isGameOver(data.gameState.status)) {
                if (data.gameState.balance !== undefined) {
                    UserDataService.updateTalCoin(data.gameState.balance)
                }
                this.updateStatsAfterGame(data.gameState.status, data.winnings || 0)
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

            // Stand alati lõpetab mängu, uuenda saldot ja statistikat
            if (data.gameState?.balance !== undefined) {
                UserDataService.updateTalCoin(data.gameState.balance)
            }
            if (data.gameState) {
                this.updateStatsAfterGame(data.gameState.status, data.winnings || 0)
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

            // Double down alati lõpetab mängu, uuenda saldot ja statistikat
            if (data.gameState?.balance !== undefined) {
                UserDataService.updateTalCoin(data.gameState.balance)
            }
            if (data.gameState) {
                this.updateStatsAfterGame(data.gameState.status, data.winnings || 0)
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
