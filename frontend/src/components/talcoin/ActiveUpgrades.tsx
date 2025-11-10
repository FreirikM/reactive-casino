/**
 * Active Upgrades Component
 * 
 * Displays user's currently owned upgrades and their levels
 * Positioned to the left of clickable coin on desktop
 * Stacked on mobile
 */

import { useState, useEffect } from 'react'
import { UserUpgrade } from '@/types/upgrade.types'
import { UpgradeApiService } from '@/services/upgrade.service'

interface ActiveUpgradesProps {
    onOpenShop: () => void
    refreshTrigger?: number
    userLevel: number
}

export default function ActiveUpgrades({ onOpenShop, refreshTrigger, userLevel }: ActiveUpgradesProps) {
    const [upgrades, setUpgrades] = useState<UserUpgrade[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadUpgrades()
    }, [refreshTrigger])

    const loadUpgrades = async () => {
        try {
            const data = await UpgradeApiService.getPurchasedUpgrades()
            setUpgrades(data.upgrades)
        } catch (error) {
            console.error('Failed to load upgrades:', error)
        } finally {
            setLoading(false)
        }
    }

    const getEffectDescription = (upgrade: UserUpgrade) => {
        switch (upgrade.effect_type) {
            case 'click_multiplier':
                return `${upgrade.effect_value}x münti klikist`
            case 'luck_boost':
                return `${upgrade.effect_value * 100}% võimalus kahekordseteks müntideks`
            case 'auto_clicker':
                return `${upgrade.effect_value * upgrade.current_level}/s automaatselt`
            case 'level_boost':
                return `-${upgrade.effect_value * upgrade.current_level * 100}% klikke`
            case 'passive_income':
                return `${upgrade.effect_value * upgrade.current_level}/h passiivne`
            default:
                return 'Tundmatu efekt'
        }
    }

    return (
        <div className="flex flex-col w-full h-full">
            {/* Card Container */}
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-xl shadow-2xl overflow-hidden h-full flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#FFEB00]/20 to-[#FFD700]/20 border-b border-[#FFEB00]/30 p-4">
                    <h3 className="text-xl sm:text-2xl font-bold text-[#FFEB00] flex items-center gap-2">
                        <span>⚡</span>
                        <span>Sinu Uuendused</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400 mt-1">
                        {upgrades.length > 0 ? `${upgrades.length} aktiivset uuendust` : 'Pole veel uuendusi'}
                    </p>
                </div>

                {/* Upgrades List */}
                <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="text-center text-white py-8">
                            <div className="animate-spin w-8 h-8 border-4 border-[#FFEB00] border-t-transparent rounded-full mx-auto"></div>
                            <p className="mt-2 text-sm">Laadin...</p>
                        </div>
                    ) : upgrades.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-5xl mb-3">🎮</div>
                            <p className="text-gray-400 text-sm sm:text-base mb-1">Pole veel uuendusi</p>
                            <p className="text-gray-500 text-xs sm:text-sm">
                                {userLevel >= 2 
                                    ? 'Vajuta nuppu all, et osta oma esimene uuendus!'
                                    : `Jõua tasemele 2, et avada uuendused pood (praegu tase ${userLevel})`
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {upgrades.map((upgrade) => (
                                <div
                                    key={upgrade.id}
                                    className="relative bg-gradient-to-br from-black/60 to-black/40 border border-[#FFEB00]/20 rounded-lg p-3 sm:p-4 hover:border-[#FFEB00]/40 transition-all duration-300 group"
                                >
                                    {/* Glow effect on hover */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#FFEB00]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg"></div>
                                    
                                    <div className="relative z-10 flex items-start gap-3">
                                        {/* Icon */}
                                        <div className="text-3xl sm:text-4xl flex-shrink-0">
                                            {upgrade.icon}
                                        </div>
                                        
                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <h4 className="text-sm sm:text-base font-bold text-white truncate">
                                                    {upgrade.upgrade_name}
                                                </h4>
                                                <span className="text-xs sm:text-sm font-bold text-[#FFEB00] bg-[#FFEB00]/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                    Lv.{upgrade.current_level}
                                                </span>
                                            </div>
                                            
                                            <p className="text-xs sm:text-sm text-[#FFEB00] font-medium">
                                                {getEffectDescription(upgrade)}
                                            </p>
                                            
                                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                                                {upgrade.description}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Shop Button */}
                <div className="p-4 border-t border-[#FFEB00]/30">
                    {userLevel >= 2 ? (
                        <button
                            onClick={onOpenShop}
                            className="w-full bg-gradient-to-r from-[#FFEB00] to-[#FFD700] hover:from-[#FFD700] hover:to-[#FFEB00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-[#FFEB00]/50 text-sm sm:text-base"
                        >
                            🛒 Osta uuendusi
                        </button>
                    ) : (
                        <div className="text-center">
                            <div className="bg-gray-800/50 border border-gray-700 rounded-lg py-3 px-4">
                                <p className="text-gray-400 text-xs sm:text-sm">
                                    🔒 Lukustatud
                                </p>
                                <p className="text-gray-500 text-xs mt-1">
                                    Jõua tasemele 2
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

