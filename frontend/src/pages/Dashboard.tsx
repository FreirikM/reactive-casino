import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import QucikActionButtons from "@/components/dashboard/QucikActionButtons";
import PlayerProfileCard from "@/components/dashboard/PlayerProfileCard";
import NewsSection from "@/components/dashboard/NewsSection";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function Dashboard() {
    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white overflow-hidden flex flex-col">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/Dashboard.jpg')] bg-cover bg-center bg-no-repeat brightness-50" />

                {/* Töölaua sisu */}
                <div className="relative z-10 flex-1">
                    <PageHeader />

                    <div className="container mx-auto max-w-[1400px] px-3 py-4 sm:px-4 sm:py-6 md:px-6 md:py-8">
                        {/* Tervituse sektsioon */}
                        <div className="mb-6 rounded-xl border border-[#FFEB00]/30 bg-black/40 p-4 shadow-2xl backdrop-blur-md sm:mb-8 sm:rounded-2xl sm:p-6 md:p-8">
                            <h2 className="mb-4 bg-gradient-to-r from-[#FFEB00] to-[#FFD700] bg-clip-text text-2xl font-bold text-transparent sm:mb-6 sm:text-3xl md:text-4xl lg:text-5xl">
                                Tere tulemast töölauale!
                            </h2>

                            <div className="space-y-3 text-gray-200 sm:space-y-4">
                                <p className="text-sm leading-relaxed sm:text-base md:text-lg">
                                    <span className="font-semibold text-[#FFEB00]">Reactnative Casino</span> ei ole lihtsalt koht,
                                    kus mängida — see on kogukond. Keskkond, mille on loonud tudengid tudengitele — koht, kus kõik 21+ saavad
                                    lõõgastuda, lõbutseda ja nautida mängimisest tulenevat heaolu ilma traditsiooniliste kasiinode surve või piiranguteta.
                                </p>
                                <p className="text-sm leading-relaxed sm:text-base md:text-lg">
                                    Mis teeb meid eriliseks? Me ei jahi suurpanustajaid — me toetame mõtlejaid, unistajaid ja tegutsejaid.
                                    Me usume, et kasiinomängud võivad olla sotsiaalsed, oskuslikud ja nutikad — mitte ainult õnne peale.
                                    Meie missioon on muuta iga kogemus lõbusaks, huvitavaks ja ausaks — sest lõbu ei peaks tulema
                                    varjatud tingimuste hinnaga.
                                </p>
                                <p className="text-sm font-medium leading-relaxed text-[#FFEB00] sm:text-base md:text-lg">
                                    Nii et haara oma sõbrad ja võida suurelt. See on Reactnative Casino ehk tudengimängude tulevik.
                                </p>
                            </div>

                            {/* Dekoratiivne eraldaja */}
                            <div className="mt-4 flex items-center gap-2 sm:mt-6 sm:gap-3">
                                <div className="h-px flex-1 bg-gradient-to-r from-[#FFEB00] to-transparent" />
                                <div className="flex gap-1">
                                    <div className="h-1.5 w-1.5 rounded-full bg-[#FFEB00]" />
                                    <div className="h-1.5 w-1.5 rounded-full bg-[#FFEB00]/60" />
                                    <div className="h-1.5 w-1.5 rounded-full bg-[#FFEB00]/30" />
                                </div>
                                <div className="h-px flex-1 bg-gradient-to-l from-[#FFEB00] to-transparent" />
                            </div>
                        </div>

                        {/* Mängija profiilikaart */}
                        <PlayerProfileCard />

                        {/* Kiirtoimingute nupud */}
                        <QucikActionButtons />

                        {/* Uudiste sektsioon */}
                        <NewsSection />
                    </div>
                </div>

                {/* Alumine jooksev tekst */}
                <BottomTicker />
            </div>
        </ProtectedRoute>
    );
}
