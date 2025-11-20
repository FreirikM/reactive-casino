/**
 * Upgrades Shop Modal
 * 
 * Näitab kõiki saadaolevaid uuendusi
 * Kasutab UserDataService cache'i saldo ja taseme jaoks
 */

import { useState, useEffect } from 'react'
import { UpgradeWithUserData } from '@/types/upgrade.types'
import { UpgradeApiService } from '@/services/upgrade.service'
import { UserDataService } from '@/services/userData.service'

interface UpgradesShopModalProps {
    isOpen: boolean
    onClose: () => void
    onPurchaseSuccess: () => void
}

export default function UpgradesShopModal({ isOpen, onClose, onPurchaseSuccess }: UpgradesShopModalProps) {
    const [upgrades, setUpgrades] = useState<UpgradeWithUserData[]>([])
    const [userLevel, setUserLevel] = useState(1)
    const [userTalcoin, setUserTalcoin] = useState(0)
    const [loading, setLoading] = useState(true)
    const [purchasing, setPurchasing] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isOpen) {
            loadUpgrades()
        }
    }, [isOpen])

    const loadUpgrades = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await UpgradeApiService.getAvailableUpgrades()
            setUpgrades(data.upgrades)
            
            // Loe tase ja saldo UserDataService'st
            const userData = UserDataService.getCurrentData()
            if (userData) {
                setUserLevel(userData.talcoin.level)
                setUserTalcoin(userData.talcoin.amount)
            }
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handlePurchase = async (upgradeId: number) => {
        setPurchasing(upgradeId)
        setError(null)
        
        try {
            await UpgradeApiService.purchaseUpgrade(upgradeId)
            
            // Loe uuendatud saldo UserDataService'st (juba uuendatud purchaseUpgrade poolt)
            const userData = UserDataService.getCurrentData()
            if (userData) {
                setUserTalcoin(userData.talcoin.amount)
            }
            
            // Uuenda uuenduste nimekirja
            await loadUpgrades()
            
            // Teavita parent komponenti
            onPurchaseSuccess()
            
            // Näita õnnestumise märki
            setTimeout(() => {
                setPurchasing(null)
            }, 1000)
        } catch (err: any) {
            setError(err.message)
            setPurchasing(null)
        }
    }

    const getEffectDescription = (upgrade: UpgradeWithUserData) => {
        switch (upgrade.effect_type) {
            case 'click_multiplier':
                return `Iga klikk annab ${upgrade.effect_value}x münti`
            case 'luck_boost':
                return `${upgrade.effect_value * 100}% võimalus saada klikist 2x münti`
            case 'auto_clicker':
                return `+${upgrade.effect_value}/s automaatne sissetulek`
            case 'level_boost':
                return `-${upgrade.effect_value * 100}% klikke järgmisele tasemele`
            case 'passive_income':
                return `+${upgrade.effect_value}/h passiivne sissetulek`
            default:
                return 'Tundmatu efekt'
        }
    }

    const canAfford = (price: number) => {
        return userTalcoin >= price
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
            {/* Modal Container */}
            <div className="relative w-full max-w-6xl max-h-[90vh] bg-gradient-to-br from-gray-900 to-black border-2 border-[#FFEB00]/50 rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="relative bg-gradient-to-r from-[#FFEB00]/30 to-[#FFD700]/30 border-b-2 border-[#FFEB00]/50 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFEB00] flex items-center gap-2 sm:gap-3">
                                <span>🛒</span>
                                <span>Uuenduste Pood</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-300 mt-1 sm:mt-2">
                                Tase {userLevel} • {userTalcoin.toLocaleString()} TalCoin
                            </p>
                        </div>
                        
                        <button
                            onClick={onClose}
                            className="text-white hover:text-[#FFEB00] transition-colors duration-300 p-2"
                        >
                            <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-180px)] custom-scrollbar">
                    {error && (
                        <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                            ❌ {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin w-12 h-12 border-4 border-[#FFEB00] border-t-transparent rounded-full mx-auto"></div>
                            <p className="text-white mt-4">Laadin uuendusi...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {upgrades.map((upgrade) => {
                                const isLocked = userLevel < upgrade.required_level
                                const affordable = canAfford(upgrade.next_price)
                                const isPurchasing = purchasing === upgrade.id
                                const owned = upgrade.user_level !== null && upgrade.user_level > 0
                                
                                return (
                                    <div
                                        key={upgrade.id}
                                        className={`relative bg-gradient-to-br from-black/80 to-black/60 border-2 rounded-xl p-4 transition-all duration-300 ${
                                            isLocked 
                                                ? 'border-gray-700 opacity-60' 
                                                : upgrade.is_maxed
                                                ? 'border-green-500/50'
                                                : 'border-[#FFEB00]/30 hover:border-[#FFEB00]/60 hover:shadow-xl hover:shadow-[#FFEB00]/20'
                                        }`}
                                    >
                                        {/* Lock Overlay */}
                                        {isLocked && (
                                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
                                                <div className="text-center">
                                                    <div className="text-4xl mb-2">🔒</div>
                                                    <p className="text-white font-bold">Nõutav tase {upgrade.required_level}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Maxed Badge */}
                                        {upgrade.is_maxed && (
                                            <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                                MAX
                                            </div>
                                        )}

                                        {/* Icon & Title */}
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className="text-4xl sm:text-5xl flex-shrink-0">{upgrade.icon}</div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-base sm:text-lg font-bold text-white truncate">
                                                    {upgrade.upgrade_name}
                                                </h3>
                                                {owned && (
                                                    <span className="inline-block text-xs font-bold text-[#FFEB00] bg-[#FFEB00]/20 px-2 py-0.5 rounded-full mt-1">
                                                        Level {upgrade.user_level}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <p className="text-xs sm:text-sm text-gray-400 mb-3 line-clamp-2">
                                            {upgrade.description}
                                        </p>

                                        {/* Effect */}
                                        <div className="bg-[#FFEB00]/10 border border-[#FFEB00]/30 rounded-lg p-2 sm:p-3 mb-3">
                                            <p className="text-xs sm:text-sm text-[#FFEB00] font-medium">
                                                ⚡ {getEffectDescription(upgrade)}
                                            </p>
                                        </div>

                                        {/* Price & Action */}
                                        {!upgrade.is_maxed && (
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <img src="/images/TalCoin.png" alt="TalCoin" className="w-5 h-5 sm:w-6 sm:h-6" />
                                                    <span className={`text-sm sm:text-base font-bold ${affordable ? 'text-[#FFEB00]' : 'text-red-400'}`}>
                                                        {upgrade.next_price.toLocaleString()}
                                                    </span>
                                                </div>
                                                
                                                <button
                                                    onClick={() => handlePurchase(upgrade.id)}
                                                    disabled={isLocked || !affordable || isPurchasing}
                                                    className={`px-3 sm:px-4 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all duration-300 ${
                                                        isLocked || !affordable
                                                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                                            : isPurchasing
                                                            ? 'bg-green-500 text-white'
                                                            : 'bg-gradient-to-r from-[#FFEB00] to-[#FFD700] text-black hover:shadow-lg hover:scale-105'
                                                    }`}
                                                >
                                                    {isPurchasing ? '✓' : owned ? 'Uuenda' : 'Osta'}
                                                </button>
                                            </div>
                                        )}

                                        {upgrade.is_maxed && (
                                            <div className="text-center py-2">
                                                <span className="text-green-400 font-bold text-sm">
                                                    ✓ Maksimaalne tase saavutatud
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

