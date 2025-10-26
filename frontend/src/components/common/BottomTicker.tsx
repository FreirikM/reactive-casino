import "../../style/components/common/BottomTicker.css"

export default function BottomTicker() {
    const TickerText = "🔥 Proovi oma õnne! 🚀 Erinevad soodustused iga nädal! 💬 Jaga seda lehte oma sõpradele! ⚡ Ehitatud React'i ja Tailwind'iga"
    return (
        <div className="fixed bottom-0 left-0 w-full overflow-hidden bg-gray-900 text-white py-2">
            <div className="flex whitespace-nowrap animate-marquee text-lg font-medium">
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
                <span className="mx-8">{TickerText}</span>
            </div>
        </div>
    );
}