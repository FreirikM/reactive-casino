import ProtectedRoute from "@/utils/ProtectedRoute";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import GameStrategyCard from "@/components/tips/GameStrategyCard";
import InteractiveBlackjackChart from "@/components/tips/InteractiveBlackjackChart";
import MythBuster from "@/components/tips/MythBuster";
import { FaExclamationTriangle, FaDice } from "react-icons/fa";
import { MdCasino } from "react-icons/md";
import { TbCardsFilled } from "react-icons/tb";

export default function Tips() {
    return (
        <ProtectedRoute>
            <div className="relative flex min-h-screen flex-col text-white">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/Tips.jpg')] bg-cover bg-center bg-no-repeat" />
                
                {/* Tumendav kiht */}
                <div className="absolute inset-0 z-0 bg-black/20" />
                
                {/* PageHeader peab olema kõrgema z-indexiga kui sisu, et burger menu toimiks */}
                <div className="relative z-30">
                    <PageHeader />
                </div>

                <div className="container relative z-10 mx-auto max-w-[1400px] flex-1 px-4 py-10 pt-28 sm:px-6">
                    
                    {/* Hero sektsioon */}
                    <div className="mb-16 animate-fade-in-down text-center">
                        <h1 className="mb-4 text-4xl font-extrabold tracking-wide text-[#FFEB00] drop-shadow-lg md:text-5xl">
                            Kasiino Akadeemia
                        </h1>
                        <p className="mx-auto max-w-2xl text-xl text-gray-300">
                            Õpi strateegiaid, halda oma bankrolli ja mängi targemalt. 
                            <span className="mt-2 block text-sm font-semibold uppercase tracking-widest text-yellow-500/80">
                                *Maja eelis on alati olemas, aga sina saad kontrollida riske.
                            </span>
                        </p>
                    </div>

                    {/* Müütide purustaja sektsioon */}
                    <div className="mb-16">
                        <MythBuster />
                    </div>

                    {/* Põhisisu: Tabel vasakul, kaardid paremal */}
                    <div className="mb-16 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                        
                        {/* Vasak veerg: Interaktiivne tabel (5 veergu) */}
                        <div className="h-full lg:col-span-5">
                            <InteractiveBlackjackChart />
                        </div>

                        {/* Parem veerg: Strateegia kaardid (7 veergu) */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-7">
                            {/* Blackjack */}
                            <GameStrategyCard title="Blackjack" icon={<TbCardsFilled />} color="text-blue-400">
                                <p className="mb-2 text-sm font-semibold text-blue-200">Eesmärk: Saa 21 lähedale ilma lõhki minemata.</p>
                                <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">Basic Strategy:</strong> Kasuta vasakul olevat tabelit.</li>
                                    <li><strong className="text-white">Card Counting:</strong> +1 madalad, -1 kõrged kaardid.</li>
                                    <li>Ära kunagi võta kindlustust (Insurance).</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Rulett */}
                            <GameStrategyCard title="Rulett" icon={<FaDice />} color="text-red-400">
                                <p className="mb-2 text-sm font-semibold text-red-200">Puhas õnnemäng.</p>
                                <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">Martingale:</strong> Duubelda peale kaotust (Ohtlik!).</li>
                                    <li><strong className="text-white">Välispanused:</strong> Punane/Must, Paaris/Paaritu (suurim võiduvõimalus).</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Slotid */}
                            <GameStrategyCard title="Slotid" icon={<MdCasino />} color="text-yellow-400">
                                <p className="mb-2 text-sm font-semibold text-yellow-200">Lihtsaim, kuid kiireim viis raha kaotada.</p>
                                <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
                                    <li><strong className="text-white">RTP:</strong> Otsi mänge RTP-ga üle 96%.</li>
                                    <li><strong className="text-white">Volatiilsus:</strong> Kõrge = harvad suured võidud.</li>
                                </ul>
                            </GameStrategyCard>

                            {/* Ohutuse kaart */}
                            <div className="h-full rounded-xl border border-orange-500/30 bg-gray-900/60 p-6 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-[1.01]">
                                <div className="mb-4 flex items-center gap-3">
                                    <FaExclamationTriangle className="text-3xl text-orange-500" />
                                    <h2 className="text-2xl font-bold text-orange-500">Ohutus</h2>
                                </div>
                                <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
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
