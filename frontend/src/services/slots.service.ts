/**
 * Slots API Service
 *
 * Handles all API communication related to Slots game.
 */

export interface SlotsStats {
    totalGamesPlayed: number
    totalWins: number
    biggestWin: number
    totalCoinsWon: number
}

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/slots`

/**
 * Get auth headers with JWT token
 */
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    }
}

/**
 * Slots API Service class
 */
export class SlotsApiService {
    /**
     * Get user's slots statistics
     */
    static async getStats(): Promise<SlotsStats> {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`, {
                method: 'GET',
                headers: getAuthHeaders()
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.message || 'Failed to fetch statistics')
            }

            const data = await response.json()
            return data
        } catch (error) {
            console.error('Failed to fetch slots stats:', error)
            throw error
        }
    }
}

