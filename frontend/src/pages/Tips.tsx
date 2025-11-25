import ProtectedRoute from "@/utils/ProtectedRoute";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import GameStrategyCard from "@/components/tips/GameStrategyCard";
import InteractiveBlackjackChart from "@/components/tips/InteractiveBlackjackChart";
import MythBuster from "@/components/tips/MythBuster";
import { FaExclamationTriangle } from "react-icons/fa";
import { FaDice } from "react-icons/fa";
import { MdCasino } from "react-icons/md";
import { TbCardsFilled } from "react-icons/tb";

export default function Tips() {
    return (
        <ProtectedRoute>
            <div
                className="min-h-screen bg-cover bg-center bg-no-repeat relative text-white flex flex-col"
                style={{ backgroundImage: "url(/images/Tips.png)" }}
            >
                <div className="absolute inset-0 bg-black/80 z-0"></div>
                
                <div className="relative z-10">
                    <PageHeader />
                </div>

                <div className="container mx-auto px-4 sm:px-6 py-10 max-w-[1400px] pt-28 flex-1 relative z-10">
                    
                    {/* Hero Section */}
                    <div className="text-center mb-16 animate-fade-in-down">
                        <h1 className="text-4xl md:text-5xl font-extrabold text-[#FFEB00] mb-4 drop-shadow-lg tracking-wide">
                            Kasiino Akadeemia
                        </h1>
                        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                            Õpi strateegiaid, halda oma bankrolli ja mängi targemalt. 
                            <span className="block mt-2 text-sm text-yellow-500/80 uppercase tracking-widest font-semibold">
                                *Maja eelis on alati olemas, aga sina saad kontrollida riske.
                            </span>
                        </p>
                    </div>

                    {/* Myth Busters Section - Prominent placement */}
                    <div className="mb-16">
                        <MythBuster />
                    </div>

                    {/* Main Content Grid: Chart on left, Cards on right */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-start">
                        
                        {/* Left Column: Interactive Chart (Takes 5 cols) */}
                        <div className="lg:col-span-5 h-full">
                            <InteractiveBlackjackChart />
                        </div>

                        {/* Right Column: Strategy Cards (Takes 7 cols) */}
                        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Blackjack */}
                            <GameStrategyCard title="Blackjack" icon={<TbCardsFilled />} color="text-blue-400">
                                <p className="font-semibold text-blue-200 text-sm mb-2">Eesmärk: Saa 21 lähedale ilma lõhki minemata.</p>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">Basic Strategy:</strong> Kasuta vasakul olevat tabelit.</li>
                                    <li><strong className="text-white">Card Counting:</strong> +1 madalad, -1 kõrged kaardid.</li>
                                    <li>Ära kunagi võta kindlustust (Insurance).</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Roulette */}
                            <GameStrategyCard title="Rulett" icon={<FaDice />} color="text-red-400">
                                <p className="font-semibold text-red-200 text-sm mb-2">Puhas õnnemäng.</p>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">Martingale:</strong> Duubelda peale kaotust (Ohtlik!).</li>
                                    <li><strong className="text-white">Välispanused:</strong> Punane/Must, Paaris/Paaritu (suurim võiduvõimalus).</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Slots */}
                            <GameStrategyCard title="Slotid" icon={<MdCasino />} color="text-yellow-400">
                                <p className="font-semibold text-yellow-200 text-sm mb-2">Lihtsaim, kuid kiireim viis raha kaotada.</p>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">RTP:</strong> Otsi mänge RTP-ga üle 96%.</li>
                                    <li><strong className="text-white">Volatiilsus:</strong> Kõrge = harvad suured võidud.</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Responsible Gaming Card (Moved here for symmetry) */}
                            <div className="bg-gray-900/60 backdrop-blur-md border border-orange-500/30 rounded-xl p-6 shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
                                <div className="flex items-center gap-3 mb-4">
                                    <FaExclamationTriangle className="text-3xl text-orange-500" />
                                    <h2 className="text-2xl font-bold text-orange-500">Ohutus</h2>
                                </div>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                                    <li>Mängi rahaga, mida oled valmis kaotama.</li>
                                    <li>Ära ürita kaotusi tagasi võita.</li>
                                    <li>Tee regulaarseid pause.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-20">
                    <BottomTicker />
                </div>
            </div>
        </ProtectedRoute>
    );
}
