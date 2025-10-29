import { useEffect, useState } from 'react'
import PageHeader from "@/components/common/PageHeader.tsx"
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"
import PlayerStatistics from "@/components/talcoin/PlayerStatistics.tsx"
import ClickableCoin from "@/components/talcoin/ClickableCoin.tsx"
import { TalcoinApiService } from "@/services/talcoin.service"

export default function TalCoin() {
    const [initialized, setInitialized] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {
        const initializeTalCoin = async () => {
            try {
                await TalcoinApiService.initialize()
                // Fetch stats once to sync cache
                await TalcoinApiService.getStats()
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
        // Trigger header update
        window.dispatchEvent(new Event('talcoin-update'))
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

                    <div className="max-w-[1400px] mx-auto px-6 py-8">
                        <h2 className="text-3xl font-bold mb-8 text-[#FFEB00]">
                            Tal-Coin
                        </h2>

                        {initialized ? (
                            <div className="space-y-8">
                                <PlayerStatistics refreshTrigger={refreshKey} />
                                <ClickableCoin onStatsUpdate={handleStatsUpdate} />
                            </div>
                        ) : (
                            <div className="text-center text-white">Initsialiseeritakse...</div>
                        )}
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}