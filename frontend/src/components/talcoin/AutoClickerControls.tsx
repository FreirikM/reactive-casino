/**
 * AutoClickerControls Component
 *
 * Allows users to activate/deactivate automatic clicking
 * Level 1: 1 click per 2 seconds
 */

import { useState, useEffect, useRef } from 'react'

interface AutoClickerControlsProps {
    onAutoClick: () => void  // Function to call when auto clicker fires
}

export default function AutoClickerControls({ onAutoClick }: AutoClickerControlsProps) {
    const [isActive, setIsActive] = useState(false)
    const [autoClickerLevel] = useState(1)  // Default level 1, will be upgradeable later
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // Calculate click interval based on level
    // Level 1: 2000ms (1 click per 2 seconds)
    const getClickInterval = (level: number): number => {
        switch (level) {
            case 1:
                return 2000  // 2 seconds
            case 2:
                return 1500  // 1.5 seconds (for future upgrade)
            case 3:
                return 1000  // 1 second (for future upgrade)
            default:
                return 2000
        }
    }

    const toggleAutoClicker = () => {
        setIsActive(prev => !prev)
    }

    // Handle auto clicker interval
    useEffect(() => {
        if (isActive) {
            // Start the auto clicker
            const interval = getClickInterval(autoClickerLevel)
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

        // Cleanup on unmount or when isActive changes
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [isActive, autoClickerLevel, onAutoClick])

    return (
        <div className="bg-black/60 backdrop-blur-[10px] border border-[#FFEB00]/30 rounded-lg p-4 sm:p-6 w-full">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFEB00] mb-4">Auto Clicker</h3>
            
            <div className="space-y-4">
                {/* Auto Clicker Level Info */}
                <div className="bg-white/5 border border-[#FFEB00]/20 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-white/70">Tase</span>
                        <span className="text-xl font-bold text-[#FFEB00]">{autoClickerLevel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-white/70">Kiirus</span>
                        <span className="text-sm text-white">1 klikk/{getClickInterval(autoClickerLevel) / 1000}s</span>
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

