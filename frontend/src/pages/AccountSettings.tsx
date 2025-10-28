import PageHeader from "@/components/common/PageHeader.tsx"

export default function AccountSettings() {
    return (
        <div className="relative min-h-screen text-white">
            {/* Background image layer */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: "url(/images/Dashboard.png)",
                    zIndex: -1
                }}
            />

            {/* Content */}
            <div className="relative z-10">
                <PageHeader />

                <div className="container mx-auto px-6 py-8">
                    <h2 className="text-3xl font-bold mb-6">
                        Konto seaded
                    </h2>
                    {/* Content will go here later */}
                </div>
            </div>
        </div>
    )
}