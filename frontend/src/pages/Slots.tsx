import { useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import SlotMachine from "@/components/slots/SlotMachine";
import SlotsStatistics from "@/components/slots/SlotsStatistics";
import SlotsInfoButton from "@/components/slots/SlotsInfoButton";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function Slots() {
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
                className="absolute inset-0 bg-cover bg-center brightness-50 -z-10"
                style={{
                    backgroundImage:
                        "url(/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg)",
                }}
            />

            {/* Main Content Container */}
            <div className="relative z-10 max-w-[1400px] mx-auto px-4 py-8 md:py-12 flex-1">
                {/* 2-Column Layout: 30% Stats | 70% Game */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column - Statistics (30%) */}
                    <div className="lg:col-span-4 order-2 lg:order-1">
                        <SlotsStatistics refreshTrigger={refreshTrigger} />
                    </div>

                    {/* Right Column - Game (70%) */}
                    <div className="lg:col-span-8 order-1 lg:order-2">
                        {/* Slot Machine Container with Glassmorphism */}
                        <div className="flex justify-center mb-6">
                            <div className="bg-black/10 backdrop-blur-sm border border-white/20 rounded-3xl shadow-2xl p-6 md:p-8 hover:border-yellow-400/40 transition-all w-full">
                                {/* Decorative corners */}
                                <div className="relative">
                                    <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-yellow-400/40 rounded-tl-xl"></div>
                                    <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-yellow-400/40 rounded-tr-xl"></div>
                                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-yellow-400/40 rounded-bl-xl"></div>
                                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-yellow-400/40 rounded-br-xl"></div>
                                    
                                    {/* Title Section */}
                                    <div className="text-center mb-6 md:mb-8">
                                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-3">
                                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">
                                                🎰 SLOTS 🎰
                                            </span>
                                        </h1>
                                        <p className="text-gray-300 text-sm md:text-base">
                                            Keeruta ja võida suuri summasid!
                                        </p>
                                    </div>

                                    {/* Slot Machine */}
                                    <div className="py-2">
                                        <SlotMachine 
                                            onGameComplete={handleGameComplete}
                                            onOpenGuide={handleOpenGuide}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Bottom Ticker */}
            <BottomTicker />

            {/* Slots Guide Modal - rendered at page level */}
            {isGuideOpen && (
                <div style={{ position: 'relative', zIndex: 10000 }}>
                    <SlotsInfoButton 
                        isOpen={isGuideOpen} 
                        onClose={() => setIsGuideOpen(false)} 
                    />
                    </div>
                )}
            </div>
        </ProtectedRoute>
    );
}
