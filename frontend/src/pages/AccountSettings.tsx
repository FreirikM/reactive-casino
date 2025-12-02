import PageHeader from "@/components/common/PageHeader"
import AccountData from "@/components/accountsettings/AccountData"
import ProtectedRoute from "@/utils/ProtectedRoute"

export default function AccountSettings() {
    return (
        <ProtectedRoute>
            <div className="relative min-h-screen text-white">
                {/* Taustapildi kiht */}
                <div className="absolute inset-0 -z-10 bg-[url('/images/Dashboard.jpg')] bg-cover bg-center bg-no-repeat brightness-50" />

                {/* Sisu */}
                <div className="relative z-10">
                    <PageHeader />

                    <div className="container mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
                        <h2 className="mb-6 text-2xl font-bold text-[#FFEB00] sm:mb-8 sm:text-3xl">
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
