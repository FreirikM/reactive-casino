/**
 * Upgrades API Service
 * 
 * TalCoin upgrade'ide ostmine ja haldamine
 * Cache haldamine toimub UserDataService kaudu
 */

import { UpgradeWithUserData, UserUpgrade, PurchaseUpgradeResponse, UserUpgradesStats } from '@/types/upgrade.types'
import { UserDataService } from './userData.service'

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/talcoin/upgrades`

// Loo autentimise päised
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('access_token')
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    }
}

/**
 * Upgrade API teenused
 */
export class UpgradeApiService {
    
    // Hangi kõik saadaolevad upgrade'id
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

    // Hangi kasutaja ostetud upgrade'id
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

    // Hangi upgrade statistika (UserDataService'st)
    static getUpgradeStats(): UserUpgradesStats {
        const userData = UserDataService.getCurrentData()
        if (!userData) {
            return {
                click_multiplier: 1,
                auto_clicker_rate: 0,
                auto_click_speed: 0,
                luck_boost: 0,
                level_boost: 0,
                passive_income_rate: 0
            }
        }
        return userData.upgrades
    }

    // Osta upgrade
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

        const data = await response.json()

        // Uuenda saldot ja upgrade statistikat
        if (data.newBalance !== undefined) {
            UserDataService.updateTalCoin(data.newBalance)
        }
        
        // Refresh userData (upgrade stats muutusid)
        await UserDataService.refresh()

        return data
    }
}

