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
            <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
                <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-4">Auto Clicker</h3>
                <div className="text-center text-white/70">Laadimine...</div>
            </div>
        )
    }

    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-4">Auto Clicker</h3>
            
            <div className="space-y-4">
                {/* Auto Clicker Level Info */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-white/70">Tase</span>
                        <span className="text-xl font-bold text-[#FFEB00]">{getDisplayLevel()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-white/70">Kiirus</span>
                        <span className="text-sm text-white">1 klikk/{clickSpeed.toFixed(1)}s</span>
                    </div>
                </div>

                {/* Toggle Button */}
                <button
                    onClick={toggleAutoClicker}
                    className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all duration-200 ${
                        isActive
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-[#FFEB00] hover:bg-[#FFD700] text-black'
                    }`}
                >
                    {isActive ? '⏸️ Peata' : '▶️ Aktiveeri'}
                </button>

                {/* Status Indicator */}
                <div className="text-center">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${
                        isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-sm font-medium">
                            {isActive ? 'Aktiivne' : 'Mitteaktiivne'}
                        </span>
                    </div>
                </div>

                {/* Info Text */}
                <div className="text-xs text-white/50 text-center mt-4 p-3 bg-white/5 rounded-lg">
                    Auto clicker klikib münti automaatselt. Tulevikus saad osta uuendusi, et suurendada kiirust!
                </div>
            </div>
        </div>
    )
}

