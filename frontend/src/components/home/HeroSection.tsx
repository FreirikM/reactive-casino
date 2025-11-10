export default function HeroSection() {
    return (
        <div className="relative z-20 py-12 sm:py-16 md:py-20 px-2 sm:px-4">
            {/* Decorative elements */}
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <div className="w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 border-2 border-[#FFEB00] rounded-full animate-pulse"></div>
            </div>
            
            <div className="relative text-center space-y-4 sm:space-y-6">
                {/* Main heading with elegant typography */}
                <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-light text-white tracking-wide px-2">
                    Eesti parim tudengite
                </h1>
                
                {/* Featured word with casino glow effect */}
                <div className="relative inline-block">
                    <h2 className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] via-[#FFD700] to-[#FFEB00] animate-gradient-x">
                        KASIINO
                    </h2>
                    {/* Glow effect */}
                    <div className="absolute inset-0 blur-xl sm:blur-2xl bg-gradient-to-r from-[#FFEB00]/30 via-[#FFD700]/30 to-[#FFEB00]/30 -z-10"></div>
                </div>
                
                {/* Subtitle */}
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 font-light tracking-wider max-w-2xl mx-auto mt-4 sm:mt-6 md:mt-8 px-4">
                    Koge põnevust ja elevust meie eksklusiivsete mängudega
                </p>
                
                {/* Decorative divider */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 pt-6 sm:pt-8">
                    <div className="w-12 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#FFEB00]"></div>
                    <div className="w-2 h-2 rounded-full bg-[#FFEB00] animate-pulse"></div>
                    <div className="w-12 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#FFEB00]"></div>
                </div>
            </div>
        </div>
    )
}

