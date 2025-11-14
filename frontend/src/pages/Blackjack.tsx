import BlackJackInfoButton from "@/components/blackjack/BlackjackInfoButton.tsx";
import PageHeader from "@/components/common/PageHeader.tsx";
import BlackjackGame from "@/components/blackjack/BlackjackGame.tsx";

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
            <BlackjackGame/>
        </div>
    )
}
