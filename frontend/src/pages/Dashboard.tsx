import PageHeader from "@/components/common/PageHeader.tsx";
import BottomTicker from "@/components/common/BottomTicker.tsx";
import QucikActionButtons from "@/components/dashboard/QucikActionButtons.tsx";
import PlayerProfileCard from "@/components/dashboard/PlayerProfileCard.tsx";
import LuckyWheelButton from "@/components/common/LuckyWheelButton.tsx";
import NewsSection from "@/components/dashboard/NewsSection.tsx";
import ProtectedRoute from "@/utils/ProtectedRoute.tsx";

export default function Dashboard() {
    return (
        /* Protected Route - takistab autentimata kasutajatel lehele pääseda */
        <ProtectedRoute>
            <div className="relative min-h-screen text-white overflow-hidden flex flex-col">
                {/* Background image layer */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                        zIndex: -1
                    }}
                />

                {/* Dashboard content */}
                <div className="flex-1 relative z-10">
                    <PageHeader />

                    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 max-w-[1400px]">
                        {/* Welcome Section */}
                        <div className="mb-6 sm:mb-8 bg-black/40 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] to-[#FFD700]">
                                Tere tulemast töölauale!
                            </h2>

                            <div className="space-y-3 sm:space-y-4 text-gray-200">
                                <p className="text-sm sm:text-base md:text-lg leading-relaxed">
                                    <span className="font-semibold text-[#FFEB00]">Reactnative Casino</span> ei ole lihtsalt koht,
                                    kus mängida — see on kogukond. Keskkond, mille on loonud tudengid tudengitele — koht, kus kõik 21+ saavad
                                    lõõgastuda, lõbutseda ja nautida mängimisest tulenevat heaolu ilma traditsiooniliste kasiinode surve või piiranguteta.
                                </p>
                                <p className="text-sm sm:text-base md:text-lg leading-relaxed">
                                    Mis teeb meid eriliseks? Me ei jahi suurpanustajaid — me toetame mõtlejaid, unistajaid ja tegutsejaid.
                                    Me usume, et kasiinomängud võivad olla sotsiaalsed, oskuslikud ja nutikad — mitte ainult õnne peale.
                                    Meie missioon on muuta iga kogemus lõbusaks, huvitavaks ja ausaks — sest lõbu ei peaks tulema
                                    varjatud tingimuste hinnaga.
                                </p>
                                <p className="text-sm sm:text-base md:text-lg leading-relaxed font-medium text-[#FFEB00]">
                                    Nii et haara oma sõbrad ja võida suurelt. See on Reactnative Casino ehk tudengimängude tulevik.
                                </p>
                            </div>

                            {/* Decorative divider */}
                            <div className="flex items-center gap-2 sm:gap-3 mt-4 sm:mt-6">
                                <div className="flex-1 h-px bg-gradient-to-r from-[#FFEB00] to-transparent"></div>
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]"></div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]/60"></div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]/30"></div>
                                </div>
                                <div className="flex-1 h-px bg-gradient-to-l from-[#FFEB00] to-transparent"></div>
                            </div>
                        </div>

                        {/* Player profile card */}
                        <PlayerProfileCard />

                        {/* Quick action buttons */}
                        <QucikActionButtons />

                        {/* News / Blog section */}
                        <NewsSection />
                    </div>
                </div>

                {/* Bottom ticker */}
                <BottomTicker />

                {/* Lucky Wheel button */}
                <LuckyWheelButton />
            </div>
        </ProtectedRoute>
    );
}
