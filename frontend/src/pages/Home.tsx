import LoginModal from "@/components/common/LoginModal.tsx";
import RegisterModal from "@/components/common/RegisterModal.tsx";
import BottomTicker from "@/components/common/BottomTicker.tsx";
import {useState} from 'react'

export default function Home() {
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)

    return (
        <div className="relative min-h-screen">
            {/* Background image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(/images/reno_casino.jpg)`,
                    zIndex: -1
                }}
            />

            {/* Main content with max-width */}
            <div className="max-w-[1400px] mx-auto">
                {/* Introduction text */}
                <div className="relative z-20 p-20">
                    <h1 className="text-6xl font-bold text-center">Eesti parim tudengite online</h1>
                    <h2 className="text-8xl font-bold text-center p-2">Kasiino</h2>
                </div>

                {/* Available games */}
                <div>
                    <h1 className="text-4xl text-center p-5">Hetkel olemasolevad mängud</h1>
                    <div className="grid grid-cols-3 gap-1 p-6 justify-center">
                        <div
                            className="group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/how-to-play-blackjack-lead.jpg"
                                alt="Gallery Image"
                                className="mx-auto w-xl h-xl"
                            />
                            <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Blackjack</h1>
                        </div>
                        <div
                            className="group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/Roulette_header_2750x1600_jsg1ap.jpg"
                                alt="Gallery Image"
                                className="mx-auto w-xl h-xl"
                            />
                            <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Rulett</h1>
                        </div>
                        <div
                            className="group overflow-hidden rounded-lg transition-transform duration-300 ease-in-out hover:scale-125">
                            <img
                                src="/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg"
                                alt="Gallery Image"
                                className="mx-auto w-xl h-xl"
                            />
                            <h1 className="text-4xl text-center p-3 group-hover:animate-bounce">Slots</h1>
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