/**
 * Active Upgrades Component
 * 
 * Näitab kasutaja ostetud uuendusi
 * Andmed loetakse UserDataService'st (cache)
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

    // Lae uuendused refresh trigger muutusel
    useEffect(() => {
        loadUpgrades()
    }, [refreshTrigger])

    const loadUpgrades = async () => {
        try {
            const data = await UpgradeApiService.getPurchasedUpgrades()
            
            // Grupeeri uuendused effect_type järgi ja loe kategooria upgrade'ide arvu
            const upgradeMap = new Map<string, { upgrade: UserUpgrade, count: number }>()
            
            data.upgrades.forEach(upgrade => {
                const existing = upgradeMap.get(upgrade.effect_type)
                
                if (!existing) {
                    // Esimene selle kategooria upgrade
                    upgradeMap.set(upgrade.effect_type, { upgrade, count: 1 })
                } else {
                    // Uuenda count'i ja võta kõrgeim effect_value
                    const newCount = existing.count + 1
                    const bestUpgrade = upgrade.effect_value > existing.upgrade.effect_value ? upgrade : existing.upgrade
                    upgradeMap.set(upgrade.effect_type, { upgrade: bestUpgrade, count: newCount })
                }
            })
            
            // Muuda tagasi massiiviks, lisa count info ja sorteeri
            const uniqueUpgrades = Array.from(upgradeMap.values())
                .map(item => ({ ...item.upgrade, categoryLevel: item.count }))
                .sort((a, b) => a.upgrade_name.localeCompare(b.upgrade_name))
            
            setUpgrades(uniqueUpgrades)
        } catch (error) {
            console.error('Failed to load upgrades:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col w-full h-full max-h-[600px]">
            {/* Card Container */}
            <div className="bg-gradient-to-br from-black/80 via-black/70 to-black/60 backdrop-blur-xl border-2 border-[#FFEB00]/30 rounded-2xl shadow-2xl overflow-hidden h-full flex flex-col hover:border-[#FFEB00]/50 transition-all">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#FFEB00]/20 via-[#FFD700]/15 to-transparent border-b-2 border-[#FFEB00]/20 p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">⚡</span>
                            <div>
                                <h3 className="text-base font-bold text-[#FFEB00]">Uuendused</h3>
                                <p className="text-xs text-gray-400">
                                    {upgrades.length > 0 ? `${upgrades.length} aktiivne` : 'Pole veel'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Upgrades List */}
                <div className="p-3 flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="relative w-12 h-12">
                                <div className="absolute inset-0 border-3 border-[#FFEB00]/20 rounded-full"></div>
                                <div className="absolute inset-0 border-3 border-[#FFEB00] border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        </div>
                    ) : upgrades.length === 0 ? (
                        <div className="text-center py-8 px-3">
                            <div className="text-5xl mb-3 opacity-50">🎮</div>
                            <p className="text-gray-400 text-sm mb-1">Pole veel uuendusi</p>
                            <p className="text-gray-500 text-xs">
                                {userLevel >= 2 
                                    ? 'Vajuta allpool olevat nuppu!'
                                    : `Jõua tasemele 2 (praegu ${userLevel})`
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {upgrades.map((upgrade) => (
                                <div
                                    key={upgrade.id}
                                    className="relative bg-gradient-to-r from-black/60 to-transparent border border-[#FFEB00]/20 rounded-xl p-3 hover:border-[#FFEB00]/50 hover:bg-black/70 transition-all duration-200 group"
                                >
                                    <div className="flex items-center gap-3">
                                        {/* Icon */}
                                        <div className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
                                            {upgrade.icon}
                                        </div>
                                        
                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <h4 className="text-sm font-bold text-white truncate">
                                                    {upgrade.upgrade_name}
                                                </h4>
                                                <span className="text-xs font-bold text-black bg-[#FFEB00] px-2 py-0.5 rounded-full whitespace-nowrap">
                                                    {(upgrade as any).categoryLevel || 1}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Shop Button */}
                <div className="p-3 border-t-2 border-[#FFEB00]/20 bg-black/40">
                    {userLevel >= 2 ? (
                        <button
                            onClick={onOpenShop}
                            className="w-full bg-gradient-to-r from-[#FFEB00] via-[#FFD700] to-[#FFEB00] hover:shadow-[0_0_20px_rgba(255,235,0,0.5)] text-black font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 text-sm flex items-center justify-center gap-2 group"
                        >
                            <span className="text-lg group-hover:scale-110 transition-transform">🛒</span>
                            <span>OSTA UUENDUSI</span>
                        </button>
                    ) : (
                        <div className="text-center bg-gray-800/50 border border-gray-700 rounded-xl py-3 px-4">
                            <p className="text-gray-400 text-xs flex items-center justify-center gap-2">
                                <span>🔒</span>
                                <span>Jõua tasemele 2</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

