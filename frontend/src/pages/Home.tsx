import BottomTicker from "@/components/common/BottomTicker"
import PageHeader from "@/components/common/PageHeader"
import HeroSection from "@/components/home/HeroSection"
import GamesShowcase from "@/components/home/GamesShowcase"
import FAQ from "@/components/home/FAQ"

export default function Home() {
    return (
        <div className="relative flex min-h-screen flex-col">
            {/* Taustapildi kiht */}
            <div className="absolute inset-0 -z-10 bg-[url('/images/reno_casino.jpg')] bg-cover bg-center bg-no-repeat brightness-40 md:bg-fixed" />

            <PageHeader />

            {/* Põhisisu */}
            <div className="container mx-auto max-w-[1400px] flex-1 px-4 py-8 sm:px-6">
                <HeroSection />
                <GamesShowcase />
                <FAQ />
            </div>

            <BottomTicker />
        </div>
    )
}
