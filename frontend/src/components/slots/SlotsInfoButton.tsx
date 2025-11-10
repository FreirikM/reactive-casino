import { useState } from "react";

type SlotsInfoButtonProps = {
    title?: string;
    content?: string;
};

export default function SlotsInfoButton({ title, content }: SlotsInfoButtonProps = {}) {
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Info-nupp paremas ülanurgas, rohkem allpool */}
            <button
                onClick={() => setOpen(true)}
                className="fixed top-36 right-6 z-50 bg-yellow-400 text-black w-10 h-10 rounded-full
             flex items-center justify-center text-2xl font-bold hover:scale-110 transition-transform shadow-lg"
                title={title || "Kuidas mängida Slotse"}
            >
                i
            </button>

            {/* taust ja sisu */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="relative bg-gray-900 border border-yellow-500/40 rounded-2xl shadow-xl p-8 max-w-lg w-[90%] text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Sulgemisnupp */}
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute top-3 right-4 text-yellow-400 text-2xl hover:text-white transition-colors"
                        >
                            ✖
                        </button>

                        <h2 className="text-2xl font-bold text-yellow-400 mb-4">
                            {title || "Kuidas mängida Slotse 🎰"}
                        </h2>

                        <p className="text-gray-200 mb-3">
                            {content || "Slots on lihtne õnnemäng, kus eesmärk on saada mitu sama sümbolit järjest."}
                        </p>
                        <p className="text-gray-200 mb-3">
                            Vajuta <span className="text-yellow-400 font-semibold">"Spin"</span> nuppu, et keerutada rullikuid.
                        </p>
                        <p className="text-gray-200 mb-3">
                            Kui kõik kolm sümbolit sobivad kokku, võidad suure auhinna!
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
