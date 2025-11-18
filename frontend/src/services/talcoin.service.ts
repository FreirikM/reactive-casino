/**
 * TalCoin API Service
 * 
 * TalCoin mündi klikkimise API
 * Cache haldamine toimub UserDataService kaudu
 */

import {ClickResponse} from '../types/talcoin.types'
import {UserDataService} from './userData.service'

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/talcoin`

// Loo autentimise päised
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    }
}

/**
 * TalCoin API teenused
 */
export class TalcoinApiService {
    
    // Tööttle mündi klikk
    static async click(): Promise<ClickResponse> {
        const response = await fetch(`${API_BASE_URL}/click`, {
            method: 'POST',
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            console.error('Click error:', errorData)
            throw new Error(errorData.message || 'Failed to process click')
        }

        const data = await response.json()

        // Uuenda cache't
        UserDataService.updateTalCoin(data.talCoinAmount, {
            level: data.coinLevel,
            totalClicks: data.totalClicks,
            clicksToNextLevel: data.clicksToNextLevel
        })

        return data
    }
}