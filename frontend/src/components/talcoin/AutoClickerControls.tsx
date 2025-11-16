/**
 * AutoClickerControls Component
 *
 * Allows users to activate/deactivate automatic clicking
 * Speed is determined by purchased upgrades from database
 */

import { useState, useEffect, useRef } from 'react'
import { UpgradeApiService } from '@/services/upgrade.service'

interface AutoClickerControlsProps {
    onAutoClick: () => void  // Function to call when auto clicker fires
    refreshTrigger?: number  // Trigger to refresh when upgrades are purchased
}

export default function AutoClickerControls({ onAutoClick, refreshTrigger }: AutoClickerControlsProps) {
    const [isActive, setIsActive] = useState(false)
    const [clickSpeed, setClickSpeed] = useState(2.0)  // Default: 2 seconds per click
    const [loading, setLoading] = useState(true)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // Load auto clicker speed from user's upgrades
    useEffect(() => {
        const loadAutoClickerSpeed = async () => {
            try {
                const stats = await UpgradeApiService.getUpgradeStats()
                setClickSpeed(stats.auto_click_speed)
            } catch (error) {
                console.error('Failed to load auto clicker speed:', error)
                // Keep default 2.0 seconds on error
            } finally {
                setLoading(false)
            }
        }

        loadAutoClickerSpeed()
    }, [refreshTrigger])  // Refresh when upgrades are purchased

    // Convert seconds to milliseconds
    const getClickInterval = (): number => {
        return clickSpeed * 1000
    }

    // Calculate level display based on speed
    const getDisplayLevel = (): number => {
        if (clickSpeed <= 0.6) return 6
        if (clickSpeed <= 0.8) return 5
        if (clickSpeed <= 1.1) return 4
        if (clickSpeed <= 1.4) return 3
        if (clickSpeed <= 1.7) return 2
        return 1  // Default level
    }

    const toggleAutoClicker = () => {
        setIsActive(prev => !prev)
    }

    // Handle auto clicker interval
    useEffect(() => {
        if (isActive && !loading) {
            // Start the auto clicker
            const interval = getClickInterval()
            intervalRef.current = setInterval(() => {
                onAutoClick()
            }, interval)
        } else {
            // Stop the auto clicker
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }

        // Cleanup on unmount or when isActive or clickSpeed changes
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [isActive, clickSpeed, loading, onAutoClick])

    if (loading) {
        return (
            <div className="bg-gradient-to-br from-black/80 via-black/70 to-black/60 backdrop-blur-xl border-2 border-[#FFEB00]/30 rounded-2xl p-4 w-full h-full max-h-[600px] flex flex-col">
                <h3 className="text-base font-bold text-[#FFEB00] mb-4">Auto Clicker</h3>
                <div className="flex items-center justify-center py-12">
                    <div className="relative w-12 h-12">
                        <div className="absolute inset-0 border-3 border-[#FFEB00]/20 rounded-full"></div>
                        <div className="absolute inset-0 border-3 border-[#FFEB00] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-gradient-to-br from-black/80 via-black/70 to-black/60 backdrop-blur-xl border-2 border-[#FFEB00]/30 rounded-2xl shadow-2xl w-full h-full max-h-[600px] flex flex-col hover:border-[#FFEB00]/50 transition-all overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FFEB00]/20 via-[#FFD700]/15 to-transparent border-b-2 border-[#FFEB00]/20 p-4">
                <div className="flex items-center gap-2">
                    <span className="text-2xl">⚡</span>
                    <div>
                        <h3 className="text-base font-bold text-[#FFEB00]">Auto Clicker</h3>
                        <p className="text-xs text-gray-400">Tase {getDisplayLevel()}</p>
                    </div>
                </div>
            </div>
            
            <div className="p-4 space-y-4 flex-1">
                {/* Speed Info Card */}
                <div className="bg-gradient-to-r from-blue-500/20 to-transparent border border-blue-400/30 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">⚡</span>
                            <span className="text-sm text-gray-300">Kiirus</span>
                        </div>
                        <span className="text-lg font-bold text-blue-400">
                            {clickSpeed.toFixed(1)}s
                        </span>
                    </div>
                </div>

                {/* Toggle Button */}
                <button
                    onClick={toggleAutoClicker}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-base transition-all duration-300 transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 ${
                        isActive
                            ? 'bg-gradient-to-r from-red-500 to-red-600 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] text-white'
                            : 'bg-gradient-to-r from-[#FFEB00] via-[#FFD700] to-[#FFEB00] hover:shadow-[0_0_20px_rgba(255,235,0,0.5)] text-black'
                    }`}
                >
                    <span className="text-2xl">{isActive ? '⏸️' : '▶️'}</span>
                    <span>{isActive ? 'PEATA' : 'AKTIVEERI'}</span>
                </button>

                {/* Status Indicator */}
                <div className="flex items-center justify-center">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 ${
                        isActive 
                            ? 'bg-green-500/20 border-green-400/50 text-green-400' 
                            : 'bg-gray-500/20 border-gray-600/50 text-gray-400'
                    }`}>
                        <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-sm font-bold">
                            {isActive ? 'AKTIIVNE' : 'VÄLJAS'}
                        </span>
                    </div>
                </div>

                {/* Info Text */}
                <div className="text-xs text-gray-400 text-center p-3 bg-black/40 rounded-xl border border-[#FFEB00]/10">
                    💡 Osta uuendusi poest, et suurendada kiirust!
                </div>
            </div>
        </div>
    )
}

