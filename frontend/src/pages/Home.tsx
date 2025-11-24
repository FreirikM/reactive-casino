import BottomTicker from "@/components/common/BottomTicker.tsx"
import PageHeader from "@/components/common/PageHeader.tsx"
import HeroSection from "@/components/home/HeroSection.tsx"
import GamesShowcase from "@/components/home/GamesShowcase.tsx"
import FAQ from "@/components/home/FAQ.tsx"

export default function Home() {
    return (
        <div className="relative min-h-screen flex flex-col">
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat md:bg-fixed brightness-40"
                style={{
                    backgroundImage: `url(/images/reno_casino.jpg)`,
                    zIndex: -1
                }}
            />

            {/* Page header */}
            <PageHeader/>

            {/* Main content with max-width */}
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 flex-1">
                <HeroSection/>
                <GamesShowcase/>
                <FAQ/>
            </div>

            <BottomTicker/>
        </div>
    )
}