import PageHeader from "@/components/common/PageHeader.tsx"
import AccountData from "@/components/accountsettings/AccountData.tsx"
import ProtectedRoute from "@/utils/ProtectedRoute.tsx"

export default function AccountSettings() {
    return (
        /* Protected Route - takistab autentimata kasutajatel lehele pääseda */
        <ProtectedRoute>
            <div className="relative min-h-screen text-white">
                {/* Tausta pilt */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50 -z-10"
                    style={{
                        backgroundImage: "url(/images/Dashboard.png)",
                    }}
                />

                {/* Sisu */}
                <div className="relative z-10">
                    <PageHeader />

                    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-[#FFEB00]">
                            Konto seaded
                        </h2>

                        <div className="grid gap-6 sm:gap-8">
                            <AccountData />
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}