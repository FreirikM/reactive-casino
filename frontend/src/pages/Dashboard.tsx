import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from "@/components/common/PageHeader.tsx";
import "@/style/pages/Dashboard.css"
import BottomTicker from "@/components/common/BottomTicker.tsx";
import QucikActionButtons from "@/components/dashboard/QucikActionButtons.tsx";

export default function Dashboard() {
    const [user, setUser] = useState<any>(null)
    const navigate = useNavigate()

    useEffect(() => {
        // Check if user is logged in
        const userData = localStorage.getItem('user')
        if (!userData) {
            // If not logged in, redirect to home page
            navigate('/')
            return
        }

        setUser(JSON.parse(userData))
    }, [navigate])

    if (!user) {
        return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            Loading...
        </div>
    }

    return (
        <div className="relative min-h-screen text-white overflow-hidden">
            {/*  Background image layer */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: "url(/images/Dashboard.png)",
                    zIndex: -1
                }}
            />

            {/* 🔹 Kogu dashboardi sisu */}
            <div className="min-h-screen relative z-10">
                {/* Reusable PageHeader - automatically shows logout for authenticated users */}
                <PageHeader />

                {/* Dashboard Content */}
                <div className="container mx-auto px-6 py-8">
                    <h2 className="text-3xl font-bold mb-6">
                        Welcome to your Dashboard!
                    </h2>
                    <div className="herotext">
                        At <span className="text-yellow-400 font-semibold">Reactnative Casino</span> we’ve built more than
                        just a place to play — we’ve created a community. A space designed for students, by students — where
                        everyone 21+ can unwind, have fun, and enjoy the thrill of gaming without the pressure or limits of traditional casinos.
                    </div>
                    <p>
                        What makes us different? We don’t chase the high rollers — we empower the thinkers, the dreamers,
                        and the doers. We believe that casino games can be social, skillful, and smart — not just chance.
                        Our mission is to make every experience enjoyable, transparent, and fair — because your fun shouldn’t come with fine print.
                        So grab your friends, spin the wheel, and take a seat at the table.
                        This is the future of student gaming. This is Reactnative Casino.
                    </p>

                    <QucikActionButtons/>

                </div>
            </div>
            {/* 🔻 Lisa see siia — otse Dashboard return'i lõppu */}
            <BottomTicker />
        </div>
    )
}

/* 🔸 Lisa see siia Dashboard komponendi alla */
const BottomTicker: React.FC = () => {
    const TickerText = "🔥 Proovi oma õnne! 🚀 Erinevad soodustused iga nädal! 💬 Jaga seda lehte oma sõpradele! ⚡ Ehitatud React'i ja Tailwind'iga"
    return (
        <div className="fixed bottom-0 left-0 w-full overflow-hidden bg-gray-900 text-white py-2">
            <div className="flex whitespace-nowrap animate-marquee text-lg font-medium">
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
            </div>

            <style>{`
                @keyframes marquee {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-100%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }
            `}</style>
        </div>
    );
};