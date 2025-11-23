import { useState } from "react";
import BlackJackInfoButton from "@/components/blackjack/BlackjackInfoButton.tsx";
import PageHeader from "@/components/common/PageHeader.tsx";
import BlackjackGame from "@/components/blackjack/BlackjackGame.tsx";
import BlackjackStatistics from "@/components/blackjack/BlackjackStatistics.tsx";
import BottomTicker from "@/components/common/BottomTicker.tsx";
import ProtectedRoute from "@/utils/ProtectedRoute.tsx";

export default function Blackjack() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    const handleGameComplete = () => {
        // Trigger statistics refresh after a game is played
        setRefreshTrigger((prev) => prev + 1);
    };

    const handleOpenGuide = () => {
        setIsGuideOpen(true);
    };

    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white overflow-hidden flex flex-col">
                <PageHeader />

            {/* Background */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50 -z-10"
                style={{
                    backgroundImage: `url(/images/how-to-play-blackjack-lead.jpg)`,
                }}
            />

            {/* Main Content Container */}
            <div className="relative z-10 max-w-[1400px] mx-auto px-4 py-8 md:py-12 flex-1">
                {/* 2-Column Layout: 30% Stats | 70% Game */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column - Statistics (30%) */}
                    <div className="lg:col-span-4 order-2 lg:order-1">
                        <BlackjackStatistics refreshTrigger={refreshTrigger} />
                    </div>

                    {/* Right Column - Game (70%) */}
                    <div className="lg:col-span-8 order-1 lg:order-2">
                        <BlackjackGame 
                            onGameComplete={handleGameComplete}
                            onOpenGuide={handleOpenGuide}
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Ticker */}
            <BottomTicker />

            {/* Blackjack Guide Modal - rendered at page level */}
            {isGuideOpen && (
                <div style={{ position: 'relative', zIndex: 10000 }}>
                    <BlackJackInfoButton 
                        isOpen={isGuideOpen} 
                        onClose={() => setIsGuideOpen(false)} 
                    />
                    </div>
                )}
            </div>
        </ProtectedRoute>
    );
}
