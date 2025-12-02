import { useEffect, useState, useRef, useCallback } from 'react'
import PageHeader from "@/components/common/PageHeader"
import ProtectedRoute from "@/utils/ProtectedRoute"
import ClickableCoin from "@/components/talcoin/ClickableCoin"
import ActiveUpgrades from "@/components/talcoin/ActiveUpgrades"
import UpgradesShopModal from "@/components/talcoin/UpgradesShopModal"
import AutoClickerControls from "@/components/talcoin/AutoClickerControls"
import { UserDataService } from "@/services/userData.service"
import { TalcoinStats } from "@/types/talcoin.types"

export default function TalCoin() {
    const [initialized, setInitialized] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)
    const [isShopOpen, setIsShopOpen] = useState(false)
    const [userLevel, setUserLevel] = useState(1)
    const [stats, setStats] = useState<TalcoinStats | null>(null)
    const clickableCoinRef = useRef<{ triggerClick: () => void } | null>(null)

    // Laadi TalCoin andmed cache'ist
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

    // Stabiliseeri callback, et vältida intervalli lähtestamist
    const handleAutoClick = useCallback(() => {
        if (clickableCoinRef.current) {
            clickableCoinRef.current.triggerClick()
        }
    }, [])

    return (
        <ProtectedRoute>
            <div className="relative flex min-h-screen flex-col overflow-hidden text-white">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/Dashboard.jpg')] bg-cover bg-center bg-no-repeat brightness-50" />

                <PageHeader />

                <div className="container mx-auto max-w-[1400px] flex-1 px-3 py-4 sm:px-4 sm:py-6 md:px-6">
                    {initialized ? (
                        <div className="space-y-6">
                            {/* Kompaktne statistika rida */}
                            {stats && (
                                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                                    {/* Mündi tase */}
                                    <div className="rounded-xl border border-[#FFEB00]/30 bg-gradient-to-br from-[#FFEB00]/20 to-[#FFD700]/10 p-4 backdrop-blur-sm transition-transform hover:scale-105">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">⚡</div>
                                            <div>
                                                <div className="text-xs text-gray-400">Level</div>
                                                <div className="text-2xl font-bold text-[#FFEB00]">{stats.coinLevel}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Kokku klikke */}
                                    <div className="rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/20 to-blue-600/10 p-4 backdrop-blur-sm transition-transform hover:scale-105">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">👆</div>
                                            <div>
                                                <div className="text-xs text-gray-400">Klikke</div>
                                                <div className="text-2xl font-bold text-white">{stats.totalClicks.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* TalCoin saldo */}
                                    <div className="rounded-xl border border-green-400/30 bg-gradient-to-br from-green-500/20 to-green-600/10 p-4 backdrop-blur-sm transition-transform hover:scale-105">
                                        <div className="flex items-center gap-3">
                                            <img 
                                                src="/images/TalCoin.png" 
                                                alt="TalCoin" 
                                                className="h-10 w-10 object-contain drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                                            />
                                            <div>
                                                <div className="text-xs text-gray-400">Saldo</div>
                                                <div className="text-2xl font-bold text-green-400">{stats.talCoinAmount.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Järgmine tase */}
                                    <div className="rounded-xl border border-purple-400/30 bg-gradient-to-br from-purple-500/20 to-purple-600/10 p-4 backdrop-blur-sm transition-transform hover:scale-105">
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

                            {/* Põhipaigutus */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                                {/* Vasak külgriba - Aktiivsed täiendused */}
                                <div className="order-3 lg:order-1 lg:col-span-3">
                                    <ActiveUpgrades 
                                        onOpenShop={() => setIsShopOpen(true)}
                                        refreshTrigger={refreshKey}
                                        userLevel={userLevel}
                                    />
                                </div>

                                {/* Keskmine - Mündi klikker */}
                                <div className="order-1 lg:order-2 lg:col-span-6">
                                    <div className="flex items-center justify-center">
                                        <ClickableCoin 
                                            ref={clickableCoinRef} 
                                            onStatsUpdate={handleStatsUpdate}
                                        />
                                    </div>
                                </div>

                                {/* Parem külgriba - Auto klikker */}
                                <div className="order-2 lg:order-3 lg:col-span-3">
                                    <AutoClickerControls 
                                        onAutoClick={handleAutoClick}
                                        refreshTrigger={refreshKey}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-[60vh] items-center justify-center">
                            <div className="text-center">
                                <div className="relative mx-auto mb-6 h-20 w-20">
                                    <div className="absolute inset-0 rounded-full border-4 border-[#FFEB00]/20" />
                                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#FFEB00] border-t-transparent" />
                                </div>
                                <p className="text-xl font-bold text-[#FFEB00]">Laadimine...</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Täienduste pood */}
                <UpgradesShopModal
                    isOpen={isShopOpen}
                    onClose={() => setIsShopOpen(false)}
                    onPurchaseSuccess={handleShopPurchase}
                />
            </div>
        </ProtectedRoute>
    )
}
