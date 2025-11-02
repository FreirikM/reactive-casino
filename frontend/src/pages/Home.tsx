import LoginModal from "@/components/common/LoginModal.tsx";
import RegisterModal from "@/components/common/RegisterModal.tsx";
import BottomTicker from "@/components/common/BottomTicker.tsx";
import {useState} from 'react'
import PageHeader from "@/components/common/PageHeader.tsx";

export default function Home() {
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)

    return (
        <div className="relative min-h-screen">
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed brightness-50"
                style={{
                    backgroundImage: `url(/images/reno_casino.jpg)`,
                    zIndex: -1
                }}
            />

            {/* Main content with max-width */}
            <div className="max-w mx-auto">
                <PageHeader/>
                {/* Introduction text */}
                <div className="relative z-20 p-20">
                    <h1 className="text-6xl font-bold text-center">Eesti parim tudengite online</h1>
                    <h2 className="text-8xl font-bold text-center p-2">Kasiino</h2>
                </div>

                {/* Available games */}
                <div>
                    <h1 className="text-4xl text-center p-20">Hetkel olemasolevad mängud</h1>
                    <div className="space-y-40 w-full p-3">
                        <div
                            className="flex flex-col md:flex-row max-w-3/4 mx-auto items-start justify-between group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/how-to-play-blackjack-lead.jpg"
                                alt="Gallery Image"
                                className="w-xl h-xl"
                            />
                            <div className="md:text-left flex-1">
                                <h1 className="text-4xl p-3 group-hover:animate-bounce">Blackjack</h1>
                                <p className="text-3xl p-9">
                                    Tunnest ennast kaartidega mugavalt? Võibolla oskad isegi natuke kaarte lugeda? Tule pane oma oskused proovile meie Blackjackis! Vaata, kas suudad võita maja vastu kõige ausamas mängus!
                                </p>
                            </div>
                        </div>
                        <div
                            className="flex flex-col md:flex-row-reverse max-w-3/4 mx-auto items-start justify-between group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/Roulette_header_2750x1600_jsg1ap.jpg"
                                alt="Gallery Image"
                                className="w-xl h-xl"
                            />
                            <div className="md:text-right flex-1">
                            <h1 className="text-4xl p-3 group-hover:animate-bounce">Rulett</h1>
                            <p className="text-3xl p-9">
                                Meeldib võtta natuke suuremaid riske? Tunned ennast õnnelikuna ja loodad saatusele? Tule keeruta meie õnneratast ja saa teada, kas su vaist räägib tõtt!
                            </p>
                            </div>
                        </div>
                        <div
                            className="flex flex-col md:flex-row max-w-3/4 mx-auto items-start justify-between group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg"
                                alt="Gallery Image"
                                className="w-xl h-xl"
                            />
                            <div className="md:text-left flex-1">
                            <h1 className="text-4xl p-3 group-hover:animate-bounce">Slots</h1>
                            <p className="text-3xl p-9">
                                "Go big or go home!" - see väide on doktriin, mille järgi sa elad! Tule panusta meie Slots masinasse ja võida või kaota kõik!
                            </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Log in and registration options */}
                <div className="text-4xl text-center pb-20">
                    <h1 className="p-3">Kasutaja juba olemas?</h1>
                    <button
                        id="loginbutton"
                        onClick={() => setIsLoginOpen(true)}
                        className="px-16 py-12 text-white border border-white hover:bg-[#FFEB00]/10 transition-colors"
                    >
                        Login
                    </button>
                    <h2 className="p-3">Oled uus?</h2>
                    <button
                        id="registerbutton"
                        onClick={() => setIsRegisterOpen(true)}
                        className="px-16 py-12 text-white border border-white hover:bg-[#FFEB00]/10 transition-colors"
                    >
                        Register
                    </button>
                    {/* Modals */}
                    <LoginModal
                        isOpen={isLoginOpen}
                        onClose={() => setIsLoginOpen(false)}
                    />
                    <RegisterModal
                        isOpen={isRegisterOpen}
                        onClose={() => setIsRegisterOpen(false)}
                    />
                </div>
            </div>

            <BottomTicker/>
        </div>
    )
}