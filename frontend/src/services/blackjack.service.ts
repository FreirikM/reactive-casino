import type {
    BlackjackGameResponse,
    BlackjackActionResponse
} from '@/types/blackjack.types';

export interface BlackjackStats {
    totalGamesPlayed: number;
    totalWins: number;
    biggestWin: number;
    totalCoinsWon: number;
}

export class BlackjackApiService {
    private static API_BASE = `${import.meta.env.VITE_API_URL}/api/blackjack`;

    // Get auth headers - EXACT same pattern as TalcoinApiService
    private static getAuthHeaders(): HeadersInit {
        const token = localStorage.getItem('access_token');
        return {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        };
    }

    static async startGame(betAmount: number): Promise<BlackjackGameResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/start`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ betAmount })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to start game');
            }

            return await response.json();
        } catch (error: any) {
            console.error('Start game error:', error);
            throw error;
        }
    }

    static async hit(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/hit`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to hit');
            }

            return await response.json();
        } catch (error: any) {
            console.error('Hit error:', error);
            throw error;
        }
    }

    static async stand(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/stand`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to stand');
            }

            return await response.json();
        } catch (error: any) {
            console.error('Stand error:', error);
            throw error;
        }
    }

    static async doubleDown(gameId: string): Promise<BlackjackActionResponse> {
        try {
            const response = await fetch(`${this.API_BASE}/double`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify({ gameId })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to double down');
            }

            return await response.json();
        } catch (error: any) {
            console.error('Double down error:', error);
            throw error;
        }
    }

    static async getStats(): Promise<BlackjackStats> {
        try {
            const response = await fetch(`${this.API_BASE}/stats`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to fetch stats');
            }

            return await response.json();
        } catch (error: any) {
            console.error('Get stats error:', error);
            throw error;
        }
    }
}

export { BlackjackApiService as default };