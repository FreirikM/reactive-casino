/**
 * TalCoin Upgrades Type Definitions (Frontend)
 */

export type UpgradeEffectType = 
    | 'click_multiplier'
    | 'auto_clicker'
    | 'auto_click_speed'
    | 'passive_income'
    | 'luck_boost'
    | 'level_boost'

export interface TalcoinUpgrade {
    id: number
    upgrade_name: string
    description: string
    base_price: number
    required_level: number
    effect_type: UpgradeEffectType
    effect_value: number
    max_level: number
    icon: string
    is_active: boolean
    sort_order: number
}

export interface UpgradeWithUserData extends TalcoinUpgrade {
    user_level: number | null
    next_price: number
    can_upgrade: boolean
    is_maxed: boolean
}

export interface UserUpgrade {
    id: number
    user_id: string
    upgrade_id: number
    current_level: number
    total_spent: number
    purchased_at: string
    last_upgraded_at: string
    // Flattened upgrade data
    upgrade_name: string
    description: string
    icon: string
    effect_type: UpgradeEffectType
    effect_value: number
}

export interface PurchaseUpgradeResponse {
    success: boolean
    upgrade: UserUpgrade
    new_talcoin_amount: number
    message: string
}

export interface UserUpgradesStats {
    click_multiplier: number
    auto_clicker_rate: number
    auto_click_speed: number  // seconds between auto clicks (lower = faster)
    luck_boost: number
    level_boost: number
    passive_income_rate: number
}

