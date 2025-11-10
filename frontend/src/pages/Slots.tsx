import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";
import SlotsInfoButton from "@/components/slots/SlotsInfoButton";
import SlotMachine from "@/components/slots/SlotMachine";
import LuckyWheelButton from "@/components/common/LuckyWheelButton";

export default function Slots() {
    return (
        <div className="relative min-h-screen text-white overflow-hidden">
            {/* 🔹 Päis */}
            <PageHeader />

            {/* 🔹 Taustapilt */}
            <div
                className="absolute inset-0 bg-cover bg-center brightness-50"
                style={{
                    backgroundImage:
                        "url(/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg)",
                    zIndex: -1,
                }}
            />

            {/* 🔹 Slot masina sektsioon */}
            <div className="relative z-10 flex flex-col items-center justify-start pt-24 gap-8">
                <h2 className="text-5xl font-bold text-yellow-400 drop-shadow-lg">
                    Slots
                </h2>

                {/* SlotMachine komponent */}
                <div className="flex flex-col items-center scale-110">
                    <SlotMachine />
                </div>

                {/* 🔹 Õnneratta ja info nupud */}
                <div className="flex flex-col items-center gap-4 mt-8">
                    <LuckyWheelButton />
                    <SlotsInfoButton
                        title="Kuidas mängida Slotse 🎰"
                        content={`Slotid on lihtsad: vali panus, tõmba kangi ja oota, et kolm ühesugust sümbolit ilmuksid.\n
                        Kui kõik kolm sobivad kokku, võidad suure auhinna!`}
                    />
                </div>
            </div>

            {/* 🔹 Lehe all jooksuriba */}
            <BottomTicker />
        </div>
    );
}
