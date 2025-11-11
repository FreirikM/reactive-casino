/**
 * TalCoin Upgrades API Service (Frontend)
 */

import { UpgradeWithUserData, UserUpgrade, PurchaseUpgradeResponse, UserUpgradesStats } from '@/types/upgrade.types'

/**
 * API baasiURL - kõik Upgrade endpointid algavad sellega
 *
 * Kasutab environment variable'it:
 * - Development (localhost): http://localhost:4000
 * - Production (Vercel): https://reactive-casino-backend.onrender.com
 */
const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/talcoin/upgrades`

const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    }
}

export class UpgradeApiService {
    /**
     * Get all available upgrades with user's purchase data
     */
    static async getAvailableUpgrades(): Promise<{
        upgrades: UpgradeWithUserData[]
        user_level: number
        user_talcoin: number
    }> {
        const response = await fetch(API_BASE_URL, {
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to fetch upgrades')
        }

        return await response.json()
    }

    /**
     * Get user's purchased upgrades
     */
    static async getPurchasedUpgrades(): Promise<{ upgrades: UserUpgrade[] }> {
        const response = await fetch(`${API_BASE_URL}/purchased`, {
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to fetch purchased upgrades')
        }

        return await response.json()
    }

    /**
     * Get user's combined upgrade stats
     */
    static async getUpgradeStats(): Promise<UserUpgradesStats> {
        const response = await fetch(`${API_BASE_URL}/stats`, {
            headers: getAuthHeaders(),
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to fetch upgrade stats')
        }

        return await response.json()
    }

    /**
     * Purchase an upgrade
     */
    static async purchaseUpgrade(upgradeId: number): Promise<PurchaseUpgradeResponse> {
        const response = await fetch(`${API_BASE_URL}/purchase`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ upgrade_id: upgradeId })
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.message || 'Failed to purchase upgrade')
        }

        return await response.json()
    }
}

