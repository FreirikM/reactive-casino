import PageHeader from "@/components/common/PageHeader.tsx";
import "@/style/pages/Dashboard.css"
import BottomTicker from "@/components/common/BottomTicker.tsx";
import QucikActionButtons from "@/components/dashboard/QucikActionButtons.tsx";
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"

export default function Dashboard() {

    return (
        /* Protected Route - takistab autentimata kasutajatel lehele pääseda */
        <ProtectedRoute>
            <div className="relative min-h-screen text-white overflow-hidden">
                {/*  Background image layer */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                        zIndex: -1
                    }}
                />

                {/* 🔹 Kogu dashboardi sisu */}
                <div className="min-h-screen relative z-10">
                    {/* Taaskasutatav PageHeader */}
                    <PageHeader />

                    {/* Dashboard Content */}
                    <div className="container mx-auto px-6 py-8">
                        <h2 className="text-3xl font-bold mb-6">
                            Tere tulemast töölauale!
                        </h2>
                        <div className="herotext">
                            <span className="text-yellow-400 font-semibold">Reactnative Casino</span> ei ole lihtsalt koht,
                            kus mängida — see on kogukond. Keskkond, mille on loonud tudengid tudengitele — koht, kus kõik 21+ saavad
                            lõõgastuda, lõbutseda ja nautida mängimisest tulenevat heaolu ilma traditsiooniliste kasiinode surve või piiranguteta.
                        </div>
                        <div className="herotext">
                            Mis teeb meid eriliseks? Me ei jahi suurpanustajaid — me toetame mõtlejaid, unistajaid ja tegutsejaid.
                            Me usume, et kasiinomängud võivad olla sotsiaalsed, oskuslikud ja nutikad — mitte ainult õnne peale.
                            Meie missioon on muuta iga kogemus lõbusaks, huvitavaks ja ausaks — sest lõbu ei peaks tulema
                            varjatud tingimuste hinnaga.
                            Nii et haara oma sõbrad ja võida suurelt.
                            See on Reactnative Casino ehk tudengimängude tulevik.
                        </div>

                        {/* Quick action buttons component */}
                        <QucikActionButtons />
                    </div>
                </div>
                <BottomTicker />
            </div>
        </ProtectedRoute>
    )
}