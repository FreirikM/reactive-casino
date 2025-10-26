import { useNavigate } from 'react-router-dom'

export default function QucikActionButtons() {

    const navigate = useNavigate()

    return (
        <div className="flex flex-col sm:flex-row justify-center items-stretch gap-6 mt-12 w-full max-w-4xl mx-auto">
            <button
                onClick={() => navigate('/blackjack')}
                className="relative flex-1 text-center p-6 rounded-lg shadow-xl overflow-hidden group transform transition-transform duration-300 hover:scale-105"
            >
                <div
                    className="absolute inset-0 bg-cover bg-center brightness-75 transition-transform duration-500 group-hover:scale-110 group-hover:brightness-100"
                    style={{ backgroundImage: "url('/images/how-to-play-blackjack-lead.jpg')" }}
                />
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-yellow-400 mb-2">Blackjack</h3>
                    <p>Play classic Blackjack!</p>
                </div>
            </button>

            <button
                onClick={() => navigate('/roulette')}
                className="relative flex-1 text-center p-6 rounded-lg shadow-xl overflow-hidden group transform transition-transform duration-300 hover:scale-105"
            >
                <div
                    className="absolute inset-0 bg-cover bg-center brightness-75 transition-transform duration-500 group-hover:scale-110 group-hover:brightness-100"
                    style={{ backgroundImage: "url('/images/Roulette_header_2750x1600_jsg1ap.jpg')" }}
                />
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-yellow-400 mb-2">Roulette</h3>
                    <p>Spin the wheel!</p>
                </div>
            </button>
            <button
                onClick={() => navigate('/slots')}
                className="relative flex-1 text-center p-6 rounded-lg shadow-xl overflow-hidden group transform transition-transform duration-300 hover:scale-105"
            >
                <div
                    className="absolute inset-0 bg-cover bg-center brightness-75 transition-transform duration-500 group-hover:scale-110 group-hover:brightness-100"
                    style={{ backgroundImage: "url('/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg')" }}
                />
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-yellow-400 mb-2">Slots</h3>
                    <p>Win the jackpot!</p>
                </div>
            </button>
        </div>
    )
}