export default function HeroSection() {
    return (
        <div className="relative z-20 py-20 px-4">
            {/* Decorative elements */}
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
                <div className="w-64 h-64 border-2 border-[#FFEB00] rounded-full animate-pulse"></div>
            </div>
            
            <div className="relative text-center space-y-6">
                {/* Main heading with elegant typography */}
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-light text-white tracking-wide">
                    Eesti parim tudengite
                </h1>
                
                {/* Featured word with casino glow effect */}
                <div className="relative inline-block">
                    <h2 className="text-7xl md:text-8xl lg:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFEB00] via-[#FFD700] to-[#FFEB00] animate-gradient-x">
                        KASIINO
                    </h2>
                    {/* Glow effect */}
                    <div className="absolute inset-0 blur-2xl bg-gradient-to-r from-[#FFEB00]/30 via-[#FFD700]/30 to-[#FFEB00]/30 -z-10"></div>
                </div>
                
                {/* Subtitle */}
                <p className="text-xl md:text-2xl text-gray-300 font-light tracking-wider max-w-2xl mx-auto mt-8">
                    Koge põnevust ja elevust meie eksklusiivsete mängudega
                </p>
                
                {/* Decorative divider */}
                <div className="flex items-center justify-center gap-4 pt-8">
                    <div className="w-16 h-px bg-gradient-to-r from-transparent to-[#FFEB00]"></div>
                    <div className="w-2 h-2 rounded-full bg-[#FFEB00] animate-pulse"></div>
                    <div className="w-16 h-px bg-gradient-to-l from-transparent to-[#FFEB00]"></div>
                </div>
            </div>
        </div>
    )
}

