import { useEffect, useState, useRef } from 'react'
import PageHeader from "@/components/common/PageHeader.tsx"
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"
import PlayerStatistics from "@/components/talcoin/PlayerStatistics.tsx"
import ClickableCoin from "@/components/talcoin/ClickableCoin.tsx"
import ActiveUpgrades from "@/components/talcoin/ActiveUpgrades.tsx"
import UpgradesShopModal from "@/components/talcoin/UpgradesShopModal.tsx"
import AutoClickerControls from "@/components/talcoin/AutoClickerControls.tsx"
import { getCachedStats } from "@/services/talcoin.service"

export default function TalCoin() {
    const [initialized, setInitialized] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)
    const [isShopOpen, setIsShopOpen] = useState(false)
    const [userLevel, setUserLevel] = useState(1)
    const clickableCoinRef = useRef<{ triggerClick: () => void } | null>(null)

    useEffect(() => {
        const initializeTalCoin = async () => {
            try {
                
                // Get user level from cache
                const stats = getCachedStats()
                if (stats) {
                    setUserLevel(stats.coinLevel)
                }
                
                // Kui stats on cache'is, näita kohe
                setInitialized(true)
            } catch (error) {
                console.error('TalCoin initialization error:', error)
                setInitialized(true)
            }
        }

        initializeTalCoin()
    }, [])

    const handleStatsUpdate = () => {
        setRefreshKey(prev => prev + 1)
        // Update user level
        const stats = getCachedStats()
        if (stats) {
            setUserLevel(stats.coinLevel)
        }
        // Trigger header update
        window.dispatchEvent(new Event('talcoin-update'))
    }

    const handleShopPurchase = () => {
        // Refresh all components after purchase
        handleStatsUpdate()
    }

    const handleAutoClick = () => {
        // Trigger a click from the auto clicker
        if (clickableCoinRef.current) {
            clickableCoinRef.current.triggerClick()
        }
    }

    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50 -z-10"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                    }}
                />

                <div className="relative z-10">
                    <PageHeader />

                    <div className="max-w-[1400px] mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 pb-24">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 md:mb-8 text-[#FFEB00]">
                            Tal-Coin
                        </h2>

                        {initialized ? (
                            <div className="space-y-6 sm:space-y-8">
                                {/* Statistics */}
                                <PlayerStatistics refreshTrigger={refreshKey} />

                                {/* Main Content: 3-Column Grid Layout (Desktop) / Stacked (Mobile) */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                                    {/* Center Column: Clickable Coin (50% on desktop, first on mobile) */}
                                    <div className="lg:col-span-6 lg:col-start-4 lg:order-2 order-1 flex justify-center items-start">
                                        <ClickableCoin ref={clickableCoinRef} onStatsUpdate={handleStatsUpdate} />
                                    </div>

                                    {/* Left Column: Active Upgrades (25% on desktop, below coin on mobile) */}
                                    <div className="lg:col-span-3 lg:col-start-1 lg:order-1 order-2 lg:row-start-1">
                                        <ActiveUpgrades 
                                            onOpenShop={() => setIsShopOpen(true)}
                                            refreshTrigger={refreshKey}
                                            userLevel={userLevel}
                                        />
                                    </div>

                                    {/* Right Column: Auto Clicker (25% on desktop, below upgrades on mobile) */}
                                    <div className="lg:col-span-3 lg:order-3 order-3">
                                        <AutoClickerControls 
                                            onAutoClick={handleAutoClick}
                                            refreshTrigger={refreshKey}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-white py-12">
                                <div className="animate-spin w-12 h-12 border-4 border-[#FFEB00] border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p>Initsialiseeritakse...</p>
                            </div>
                        )}
                    </div>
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