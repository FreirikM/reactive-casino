import { useNavigate } from 'react-router-dom'

export default function QucikActionButtons() {

    const navigate = useNavigate()

    return (
        <div className="mt-8 sm:mt-10 md:mt-12 mb-12 sm:mb-14 md:mb-16">
            {/* Section Header */}
            <div className="text-center mb-6 sm:mb-8">
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] to-[#FFD700] mb-2">
                    Kiirtoimingud
                </h3>
                <p className="text-gray-400 text-sm sm:text-base md:text-lg px-4">Vali mäng ja alusta kohe mängimist</p>
            </div>

            {/* Game Buttons Grid */}
            <div className="flex flex-col sm:flex-row justify-center items-stretch gap-4 sm:gap-5 md:gap-6 w-full max-w-5xl mx-auto">
                <button
                    onClick={() => navigate('/blackjack')}
                    className="relative flex-1 text-center p-6 sm:p-7 md:p-8 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden group transform transition-all duration-300 hover:scale-105 border-2 border-[#FFEB00]/30 hover:border-[#FFEB00]/70 bg-black/30 backdrop-blur-sm"
                >
                    {/* Background Image with Overlay */}
                    <div
                        className="absolute inset-0 bg-cover bg-center brightness-50 transition-all duration-500 group-hover:scale-110 group-hover:brightness-75"
                        style={{ backgroundImage: "url('/images/how-to-play-blackjack-lead.jpg')" }}
                    />
                    {/* Dark gradient overlay for better text visibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
                    
                    {/* Content */}
                    <div className="relative z-10 space-y-2 sm:space-y-3">
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFEB00] group-hover:text-[#FFD700] transition-colors duration-300">
                            Blackjack
                        </h3>
                        <p className="text-gray-200 text-xs sm:text-sm md:text-base font-light">Mängi klassikalist Blackjack!</p>
                        
                        {/* Hover indicator */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pt-1 sm:pt-2">
                            <span className="text-[#FFEB00] text-xs font-medium tracking-wider flex items-center justify-center gap-2">
                                MÄNGI KOHE
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </span>
                        </div>
                    </div>
                    
                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>

                <button
                    onClick={() => navigate('/roulette')}
                    className="relative flex-1 text-center p-6 sm:p-7 md:p-8 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden group transform transition-all duration-300 hover:scale-105 border-2 border-[#FFEB00]/30 hover:border-[#FFEB00]/70 bg-black/30 backdrop-blur-sm"
                >
                    {/* Background Image with Overlay */}
                    <div
                        className="absolute inset-0 bg-cover bg-center brightness-50 transition-all duration-500 group-hover:scale-110 group-hover:brightness-75"
                        style={{ backgroundImage: "url('/images/Roulette_header_2750x1600_jsg1ap.jpg')" }}
                    />
                    {/* Dark gradient overlay for better text visibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
                    
                    {/* Content */}
                    <div className="relative z-10 space-y-2 sm:space-y-3">
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFEB00] group-hover:text-[#FFD700] transition-colors duration-300">
                            Rulett
                        </h3>
                        <p className="text-gray-200 text-xs sm:text-sm md:text-base font-light">Keeruta ratast!</p>
                        
                        {/* Hover indicator */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pt-1 sm:pt-2">
                            <span className="text-[#FFEB00] text-xs font-medium tracking-wider flex items-center justify-center gap-2">
                                MÄNGI KOHE
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </span>
                        </div>
                    </div>
                    
                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>

                <button
                    onClick={() => navigate('/slots')}
                    className="relative flex-1 text-center p-6 sm:p-7 md:p-8 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden group transform transition-all duration-300 hover:scale-105 border-2 border-[#FFEB00]/30 hover:border-[#FFEB00]/70 bg-black/30 backdrop-blur-sm"
                >
                    {/* Background Image with Overlay */}
                    <div
                        className="absolute inset-0 bg-cover bg-center brightness-50 transition-all duration-500 group-hover:scale-110 group-hover:brightness-75"
                        style={{ backgroundImage: "url('/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg')" }}
                    />
                    {/* Dark gradient overlay for better text visibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
                    
                    {/* Content */}
                    <div className="relative z-10 space-y-2 sm:space-y-3">
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFEB00] group-hover:text-[#FFD700] transition-colors duration-300">
                            Slots
                        </h3>
                        <p className="text-gray-200 text-xs sm:text-sm md:text-base font-light">Võida jackpot!</p>
                        
                        {/* Hover indicator */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pt-1 sm:pt-2">
                            <span className="text-[#FFEB00] text-xs font-medium tracking-wider flex items-center justify-center gap-2">
                                MÄNGI KOHE
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </span>
                        </div>
                    </div>
                    
                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-[#FFEB00]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
            </div>
        </div>
    )
}