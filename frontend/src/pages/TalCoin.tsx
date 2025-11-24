import { useEffect, useState, useRef, useCallback } from 'react'
import PageHeader from "@/components/common/PageHeader.tsx"
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"
import ClickableCoin from "@/components/talcoin/ClickableCoin.tsx"
import ActiveUpgrades from "@/components/talcoin/ActiveUpgrades.tsx"
import UpgradesShopModal from "@/components/talcoin/UpgradesShopModal.tsx"
import AutoClickerControls from "@/components/talcoin/AutoClickerControls.tsx"
import { UserDataService } from "@/services/userData.service"
import { TalcoinStats } from "@/types/talcoin.types"

export default function TalCoin() {
    const [initialized, setInitialized] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)
    const [isShopOpen, setIsShopOpen] = useState(false)
    const [userLevel, setUserLevel] = useState(1)
    const [stats, setStats] = useState<TalcoinStats | null>(null)
    const clickableCoinRef = useRef<{ triggerClick: () => void } | null>(null)

    // UNIFIED DATA: Laadi TalCoin andmed cache'ist
    useEffect(() => {
        const userData = UserDataService.getCurrentData()
        if (userData) {
            setUserLevel(userData.talcoin.level)
            const talcoinStats: TalcoinStats = {
                coinLevel: userData.talcoin.level,
                clicksToNextLevel: userData.talcoin.clicksToNextLevel,
                totalClicks: userData.talcoin.totalClicks,
                talCoinAmount: userData.talcoin.amount
            }
            setStats(talcoinStats)
        }
        setInitialized(true)

        // Kuula user-data-update events
        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent
            const data = customEvent.detail
            setUserLevel(data.talcoin.level)
            const updatedStats: TalcoinStats = {
                coinLevel: data.talcoin.level,
                clicksToNextLevel: data.talcoin.clicksToNextLevel,
                totalClicks: data.talcoin.totalClicks,
                talCoinAmount: data.talcoin.amount
            }
            setStats(updatedStats)
        }

        window.addEventListener('user-data-update', handleDataUpdate)
        return () => window.removeEventListener('user-data-update', handleDataUpdate)
    }, [])

    const handleStatsUpdate = () => {
        setRefreshKey(prev => prev + 1)
    }

    const handleShopPurchase = () => {
        handleStatsUpdate()
    }

    // Stabilize the callback to prevent interval resets
    const handleAutoClick = useCallback(() => {
        // Käivita klikk auto clickeri kaudu
        if (clickableCoinRef.current) {
            clickableCoinRef.current.triggerClick()
        }
    }, []) // Empty dependencies - clickableCoinRef is a ref and doesn't need to be in deps

    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white overflow-hidden flex flex-col">
                {/* Background */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50 -z-10"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                    }}
                />

                <PageHeader />

                <div className="max-w-[1400px] mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 flex-1">
                    {initialized ? (
                        <div className="space-y-6">
                            {/* Compact Stats Row */}
                            {stats && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                                    {/* Coin Level */}
                                    <div className="bg-gradient-to-br from-[#FFEB00]/20 to-[#FFD700]/10 backdrop-blur-sm border border-[#FFEB00]/30 rounded-xl p-4 hover:scale-105 transition-transform">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">⚡</div>
                                            <div>
                                                <div className="text-xs text-gray-400">Level</div>
                                                <div className="text-2xl font-bold text-[#FFEB00]">{stats.coinLevel}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Total Clicks */}
                                    <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 backdrop-blur-sm border border-blue-400/30 rounded-xl p-4 hover:scale-105 transition-transform">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">👆</div>
                                            <div>
                                                <div className="text-xs text-gray-400">Klikke</div>
                                                <div className="text-2xl font-bold text-white">{stats.totalClicks.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* TalCoin Balance */}
                                    <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 backdrop-blur-sm border border-green-400/30 rounded-xl p-4 hover:scale-105 transition-transform">
                                        <div className="flex items-center gap-3">
                                            <img 
                                                src="/images/TalCoin.png" 
                                                alt="TalCoin" 
                                                className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                                            />
                                            <div>
                                                <div className="text-xs text-gray-400">Saldo</div>
                                                <div className="text-2xl font-bold text-green-400">{stats.talCoinAmount.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Next Level */}
                                    <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 backdrop-blur-sm border border-purple-400/30 rounded-xl p-4 hover:scale-105 transition-transform">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">🎯</div>
                                            <div>
                                                <div className="text-xs text-gray-400">Järgmiseni</div>
                                                <div className="text-2xl font-bold text-purple-400">{stats.clicksToNextLevel}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Main Layout */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                                {/* Left Sidebar - Active Upgrades */}
                                <div className="lg:col-span-3 order-3 lg:order-1">
                                    <ActiveUpgrades 
                                        onOpenShop={() => setIsShopOpen(true)}
                                        refreshTrigger={refreshKey}
                                        userLevel={userLevel}
                                    />
                                </div>

                                {/* Center - Hero Coin */}
                                <div className="lg:col-span-6 order-1 lg:order-2">
                                    <div className="flex justify-center items-center">
                                        <ClickableCoin 
                                            ref={clickableCoinRef} 
                                            onStatsUpdate={handleStatsUpdate}
                                        />
                                    </div>
                                </div>

                                {/* Right Sidebar - Auto Clicker */}
                                <div className="lg:col-span-3 order-2 lg:order-3">
                                    <AutoClickerControls 
                                        onAutoClick={handleAutoClick}
                                        refreshTrigger={refreshKey}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center min-h-[60vh]">
                            <div className="text-center">
                                <div className="relative w-20 h-20 mx-auto mb-6">
                                    <div className="absolute inset-0 border-4 border-[#FFEB00]/20 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-[#FFEB00] border-t-transparent rounded-full animate-spin"></div>
                                </div>
                                <p className="text-xl text-[#FFEB00] font-bold">Laadimine...</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Upgrades Shop Modal */}
                <UpgradesShopModal
                    isOpen={isShopOpen}
                    onClose={() => setIsShopOpen(false)}
                    onPurchaseSuccess={handleShopPurchase}
                />
            </div>
        </ProtectedRoute>
    )
}