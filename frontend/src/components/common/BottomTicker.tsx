export default function BottomTicker() {
    const TickerText = "🔥 Proovi oma õnne! 🚀 Erinevad soodustused iga nädal! 💬 Jaga seda lehte oma sõpradele! ⚡ Ehitatud React'i ja Tailwind'iga"
    return (
        <div className="fixed bottom-0 left-0 w-full overflow-hidden bg-gray-900 text-white py-2 sm:py-3">
            <div className="flex whitespace-nowrap animate-marquee text-sm sm:text-base md:text-lg font-medium">
                <span className="mx-4 sm:mx-8">{TickerText}</span>
                <span className="mx-4 sm:mx-8">{TickerText}</span>
                <span className="mx-4 sm:mx-8">{TickerText}</span>
                <span className="mx-4 sm:mx-8">{TickerText}</span>
            </div>
            <div className="flex whitespace-nowrap justify-center text-xs sm:text-sm px-2 sm:px-4">
                Tähelepanu! Tegemist on hasartmängu reklaamiga. Hasartmäng pole sobiv viis rahaliste probleemide lahendamiseks.
                Tutvu reeglitega ja käitu vastutustundlikult! Hasartmängudes osalemine võib tekitada sõltuvust.
                Sõltuvuse või probleemide tekkimisel leiad abi www.15410.ee
            </div>
        </div>
    );
}