/**
 * RULETIMÄNG - Peamine lehekülg
 * 
 * Refactored to use RouletteGame component for game logic and UI
 */

import { useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import RouletteInfoButton from "@/components/roulette/RouletteInfoButton";
import RouletteGame from "@/components/roulette/RouletteGame";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function Rulett() {
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    const handleOpenGuide = () => {
        setIsGuideOpen(true);
    };

    return (
        <ProtectedRoute>
            <div className="relative flex min-h-screen flex-col text-white">
                {/* Taustapildi kiht */}
                <div className="fixed inset-0 -z-10 bg-[url('/images/Roulette.jpg')] bg-cover bg-center brightness-[0.35]" />

                <PageHeader />

                {/* Peamine sisu */}
                <div className="relative z-10 flex flex-1 flex-col items-center px-2 py-4 sm:px-4 sm:py-8">
                    <RouletteGame onOpenGuide={handleOpenGuide} />
                </div>

                <BottomTicker />
                <RouletteInfoButton isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
            </div>
        </ProtectedRoute>
    );
}
