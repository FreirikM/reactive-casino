import { useState } from "react";
import BlackJackInfoButton from "@/components/blackjack/BlackjackInfoButton";
import PageHeader from "@/components/common/PageHeader";
import BlackjackGame from "@/components/blackjack/BlackjackGame";
import BlackjackStatistics from "@/components/blackjack/BlackjackStatistics";
import BottomTicker from "@/components/common/BottomTicker";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function Blackjack() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    // Uuenda statistikat pärast mängu lõppu
    const handleGameComplete = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

    const handleOpenGuide = () => {
        setIsGuideOpen(true);
    };

    return (
        <ProtectedRoute>
            <div className="relative flex min-h-screen flex-col overflow-hidden text-white">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/how-to-play-blackjack-lead.jpg')] bg-cover bg-center bg-no-repeat brightness-50" />

                <PageHeader />

                {/* Põhisisu */}
                <div className="container relative z-10 mx-auto max-w-[1400px] flex-1 px-4 py-8 md:py-12">
                    {/* 2-veeruline paigutus: 30% Statistika | 70% Mäng */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Vasak veerg - Statistika (30%) */}
                        <div className="order-2 lg:order-1 lg:col-span-4">
                            <BlackjackStatistics refreshTrigger={refreshTrigger} />
                        </div>

                        {/* Parem veerg - Mäng (70%) */}
                        <div className="order-1 lg:order-2 lg:col-span-8">
                            <BlackjackGame 
                                onGameComplete={handleGameComplete}
                                onOpenGuide={handleOpenGuide}
                            />
                        </div>
                    </div>
                </div>

                <BottomTicker />

                {/* Blackjacki juhendi modaal */}
                {isGuideOpen && (
                    <div className="relative z-[10000]">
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
