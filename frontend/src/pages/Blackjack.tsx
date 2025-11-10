import { Link } from 'react-router-dom'
import BlackJackInfoButton from "@/components/blackjack/BlackjackInfoButton.tsx";
import PageHeader from "@/components/common/PageHeader.tsx";

export default function Blackjack() {
    return (
        <div className="relative min-h-screen">
            {/* Background image layer with reduced brightness */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(/images/how-to-play-blackjack-lead.jpg)`,
                    zIndex: -1
                }}
            />
            <PageHeader/>
            <BlackJackInfoButton/>
            {/* Gameboard */}
            <div className="flex flex-col items-center justify-center h-screen space-y-6">
                <div className="w-2/3 h-2/3 bg-black/70 rounded-lg shadow-lg backdrop-blur-sm">
                    <div className="absolute top-1/4 left-1/4">
                        <h1 className="text-5xl">Diiler:</h1>
                    </div>
                    <div className="absolute bottom-1/4 left-1/4 -translate-y-1/2">
                        <h1 className="text-5xl">sina:</h1>
                    </div>
                </div>
                <div className="flex justify-center gap-60">
                    <button className="text-yellow-400 text-4xl cursor-pointer">
                        Hit
                    </button>
                    <button className="text-yellow-400 text-4xl cursor-pointer">
                        Stand
                    </button>
                </div>
            </div>
        </div>
    )
}