/**
 * Game Config Service
 * 
 * Handles STATIC data that doesn't change often:
 * - Upgrade definitions (name, description, base price)
 * - Level definitions (clicks required)
 * 
 * This data is loaded ONCE on app start and cached.
 */

export interface StaticUpgrade {
    id: number
    upgrade_name: string
    description: string
    base_price: number
    effect_type: string
    effect_value: number
    max_level: number
    icon: string
    required_level: number
}

export interface StaticLevel {
    level: number
    clicks_to_next_level: number
}

export class GameConfigService {
    private static upgrades: StaticUpgrade[] | null = null
    private static levels: StaticLevel[] | null = null
    private static initialized = false

    /**
     * Load static data from backend
     * Call this when App.tsx mounts or after login
     */
    static async initialize(): Promise<void> {
        if (this.initialized) return

        try {
            // Try to load from localStorage first for instant load
            const cached = localStorage.getItem('game_static_config')
            if (cached) {
                const data = JSON.parse(cached)
                this.upgrades = data.upgrades
                this.levels = data.levels
                this.initialized = true
                console.log('✅ Loaded static game config from cache')
                
                // Optional: Background refresh to check for updates
                this.fetchAndCache().catch(console.error)
                return
            }

            await this.fetchAndCache()

        } catch (error) {
            console.error('Failed to initialize game config:', error)
        }
    }

    private static async fetchAndCache() {
        console.log('🔄 Fetching static game config...')
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/config/static`)
        
        if (!response.ok) {
            throw new Error('Failed to fetch static config')
        }

        const data = await response.json()
        this.upgrades = data.upgrades
        this.levels = data.levels
        this.initialized = true

        localStorage.setItem('game_static_config', JSON.stringify(data))
        console.log('✅ Fetched and cached static game config')
    }

    static getUpgrades(): StaticUpgrade[] {
        return this.upgrades || []
    }

    static getLevels(): StaticLevel[] {
        return this.levels || []
    }
    
    static getUpgradeById(id: number): StaticUpgrade | undefined {
        return this.upgrades?.find(u => u.id === id)
    }
}

