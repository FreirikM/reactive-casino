interface GameCardProps {
    image: string
    title: string
    description: string
    reverse?: boolean
}

function GameCard({ image, title, description, reverse = false }: GameCardProps) {
    return (
        <div
            className={`flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} mx-auto items-center gap-6 md:gap-8 group`}
        >
            {/* Image container with hover effects */}
            <div className="relative w-full md:w-1/2 overflow-hidden rounded-xl">
                {/* Golden border glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#FFEB00]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
                
                {/* Image with overlay */}
                <div className="relative overflow-hidden rounded-xl border-2 border-[#FFEB00]/20 group-hover:border-[#FFEB00]/60 transition-all duration-500">
                    <img
                        src={image}
                        alt={`${title} game`}
                        className="w-full h-64 md:h-80 object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    {/* Dark overlay for better text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500"></div>
                </div>
            </div>

            {/* Content container */}
            <div className={`flex-1 ${reverse ? 'md:text-right' : 'md:text-left'} text-center md:text-left space-y-4`}>
                {/* Title with golden accent */}
                <h3 className="text-4xl md:text-5xl font-bold text-white relative inline-block">
                    <span className="relative z-10">{title}</span>
                    <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-[#FFEB00]/30 to-transparent transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
                </h3>
                
                {/* Description */}
                <p className="text-lg md:text-xl text-gray-300 leading-relaxed font-light max-w-xl">
                    {description}
                </p>
                
                {/* Call to action hint */}
                <div className={`flex items-center gap-2 ${reverse ? 'md:justify-end' : 'md:justify-start'} justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 pt-4`}>
                    <span className="text-[#FFEB00] text-sm font-medium tracking-wider">ALUSTA MÄNGIMIST</span>
                    <svg className="w-4 h-4 text-[#FFEB00] animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                </div>
            </div>
        </div>
    )
}

export default function GamesShowcase() {
    const games = [
        {
            image: "/images/how-to-play-blackjack-lead.jpg",
            title: "Blackjack",
            description: "Tunnest ennast kaartidega mugavalt? Võibolla oskad isegi natuke kaarte lugeda? Tule pane oma oskused proovile meie Blackjackis! Vaata, kas suudad võita maja vastu kõige ausamas mängus!",
            reverse: false
        },
        {
            image: "/images/Roulette_header_2750x1600_jsg1ap.jpg",
            title: "Rulett",
            description: "Meeldib võtta natuke suuremaid riske? Tunned ennast õnnelikuna ja loodad saatusele? Tule keeruta meie õnneratast ja saa teada, kas su vaist räägib tõtt!",
            reverse: true
        },
        {
            image: "/images/Slots-carousels-on-GSR-casino-floor_q085_1920x1080.jpg",
            title: "Slots",
            description: '"Go big or go home!" - see väide on doktriin, mille järgi sa elad! Tule panusta meie Slots masinasse ja võida või kaota kõik!',
            reverse: false
        }
    ]

    return (
        <div className="py-16 md:py-24">
            {/* Section header */}
            <div className="text-center mb-16 space-y-4">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-white tracking-wide">
                    Meie
                    <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] to-[#FFD700] mx-3">
                        Mängud
                    </span>
                </h2>
                <p className="text-gray-400 text-lg font-light">Vali oma lemmik ja alusta mängimist</p>
                
                {/* Decorative divider */}
                <div className="flex items-center justify-center gap-3 pt-4">
                    <div className="w-12 h-px bg-gradient-to-r from-transparent to-[#FFEB00]"></div>
                    <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]/60"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-[#FFEB00]/30"></div>
                    </div>
                    <div className="w-12 h-px bg-gradient-to-l from-transparent to-[#FFEB00]"></div>
                </div>
            </div>

            {/* Games grid */}
            <div className="space-y-24 md:space-y-32">
                {games.map((game, index) => (
                    <GameCard
                        key={index}
                        image={game.image}
                        title={game.title}
                        description={game.description}
                        reverse={game.reverse}
                    />
                ))}
            </div>
        </div>
    )
}

