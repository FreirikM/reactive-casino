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
                <div className="absolute inset-0 -z-10 bg-[url('/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg')] bg-cover bg-center brightness-50" />

                <PageHeader />

                {/* Põhisisu */}
                <div className="container relative z-10 mx-auto max-w-[1400px] flex-1 px-4 py-8 md:py-12">
                    {/* 2-veeruline paigutus: 30% Statistika | 70% Mäng */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Vasak veerg - Statistika (30%) */}
                        <div className="order-2 lg:order-1 lg:col-span-4">
                            <SlotsStatistics refreshTrigger={refreshTrigger} />
                        </div>

                        {/* Parem veerg - Mäng (70%) */}
                        <div className="order-1 lg:order-2 lg:col-span-8">
                            {/* Slotimasina konteiner klaasefektiga */}
                            <div className="mb-6 flex justify-center">
                                <div className="w-full rounded-3xl border border-white/20 bg-black/10 p-6 shadow-2xl backdrop-blur-sm transition-all hover:border-yellow-400/40 md:p-8">
                                    {/* Dekoratiivsed nurgad */}
                                    <div className="relative">
                                        <div className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-2 border-t-2 border-yellow-400/40" />
                                        <div className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-2 border-t-2 border-yellow-400/40" />
                                        <div className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-2 border-l-2 border-yellow-400/40" />
                                        <div className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-yellow-400/40" />
                                        
                                        {/* Pealkirja sektsioon */}
                                        <div className="mb-6 text-center md:mb-8">
                                            <h1 className="mb-3 text-4xl font-bold sm:text-5xl md:text-6xl">
                                                <span className="bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">
                                                    🎰 SLOTS 🎰
                                                </span>
                                            </h1>
                                            <p className="text-sm text-gray-300 md:text-base">
                                                Keeruta ja võida suuri summasid!
                                            </p>
                                        </div>

                                        {/* Slotimasin */}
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

                <BottomTicker />

                {/* Slotide juhendi modaal */}
                {isGuideOpen && (
                    <div className="relative z-[10000]">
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
