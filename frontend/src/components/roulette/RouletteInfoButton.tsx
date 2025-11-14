import { useState } from "react";


export default function RouletteInfoButton() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="fixed top-36 right-6 z-50 bg-yellow-400 text-black w-12 h-12 rounded-full
                    flex items-center justify-center text-2xl font-bold hover:scale-110 transition-transform
                    shadow-lg hover:shadow-yellow-400/50"
                title="Kuidas mängida Ruletti"
            >
                I
            </button>

            {/* Modaalaken */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-4 pt-24"
                    onClick={() => setOpen(false)}
                >
                    <div
                        className="relative bg-gradient-to-b from-gray-900 to-gray-800 border-2 border-yellow-500/50
                            rounded-2xl shadow-2xl max-w-3xl w-full max-h-[calc(100vh-120px)] overflow-y-auto text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Päis */}
                        <div className="sticky top-0 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-yellow-500/30 p-6 z-10">
                            <button
                                onClick={() => setOpen(false)}
                                className="absolute top-4 right-4 text-yellow-400 text-3xl hover:text-white
                                    transition-colors hover:rotate-90 duration-300"
                            >
                                ✖
                            </button>
                            <h2 className="text-3xl font-bold text-yellow-400 mb-2">🎡 Kuidas mängida Ruletti</h2>
                            <p className="text-gray-400 text-sm">Õnnemäng numbrite ja värvidega</p>
                        </div>

                        {/* Sisu */}
                        <div className="p-6 space-y-6">
                            {/* Kuidas mängida */}
                            <section>
                                <h3 className="text-xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                                    <span>🎮</span> Kuidas mängida
                                </h3>
                                <ol className="space-y-2 text-gray-200">
                                    <li><span className="text-yellow-400 font-bold">1.</span> Vali panuse summa (5–1000 TalCoini)</li>
                                    <li><span className="text-yellow-400 font-bold">2.</span> Vali kas konkreetne <span className="text-yellow-400 font-semibold">number</span> või <span className="text-yellow-400 font-semibold">värv</span></li>
                                    <li><span className="text-yellow-400 font-bold">3.</span> Vajuta <span className="text-yellow-400 font-semibold">SPIN</span> ja oota tulemust</li>
                                </ol>
                            </section>

                            {/* Panustamise tüübid */}
                            <section className="bg-gray-800/50 rounded-xl p-4 border border-yellow-500/20">
                                <h3 className="text-xl font-bold text-yellow-400 mb-3">💰 Panustamise tüübid</h3>
                                <ul className="text-gray-300 space-y-2">
                                    <li>🔴 <span className="text-red-400 font-semibold">Punane</span> – võiduvõimalus ~48%</li>
                                    <li>⚫ <span className="text-gray-300 font-semibold">Must</span> – võiduvõimalus ~48%</li>
                                    <li>🟩 <span className="text-green-400 font-semibold">Null (0)</span> – võiduvõimalus ~2.7%</li>
                                    <li>🎯 <span className="text-yellow-400 font-semibold">Konkreetne number</span> – võiduvõimalus 1/37 (~2.7%)</li>
                                </ul>
                            </section>

                            {/* Võidutabel */}
                            <section className="bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 rounded-xl p-4 border-2 border-yellow-500/50">
                                <h3 className="text-xl font-bold text-yellow-400 mb-3">🏆 Võidutabel</h3>
                                <table className="w-full text-gray-300 border-collapse">
                                    <thead>
                                    <tr className="text-yellow-400 text-left border-b border-yellow-400/30">
                                        <th className="p-2">Panus</th>
                                        <th className="p-2">Võidukordaja</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr className="border-b border-gray-700">
                                        <td className="p-2">Värv (punane/must)</td>
                                        <td className="p-2 text-green-400 font-bold">2x</td>
                                    </tr>
                                    <tr className="border-b border-gray-700">
                                        <td className="p-2">Konkreetne number</td>
                                        <td className="p-2 text-green-400 font-bold">36x</td>
                                    </tr>
                                    <tr>
                                        <td className="p-2">Null (0)</td>
                                        <td className="p-2 text-green-400 font-bold">36x</td>
                                    </tr>
                                    </tbody>
                                </table>
                            </section>

                            {/* Näpunäited */}
                            <section>
                                <h3 className="text-xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                                    <span>💡</span> Näpunäited mängimiseks
                                </h3>
                                <ul className="space-y-2 text-gray-300">
                                    <li>• Alusta väikse panusega ja jälgi mustrit</li>
                                    <li>• Ära proovi “tagasi võita” kaotust kohe – rulett on juhuslik</li>
                                    <li>• Null (0) on kasiino eelis – väldi ainult ühe värvi panustamist pikaajaliselt</li>
                                    <li>• Mängi lõbuks, mitte tulu saamiseks</li>
                                </ul>
                            </section>

                            {/* Statistika */}
                            <section>
                                <h3 className="text-xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                                    <span>📊</span> Statistika
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
                                        <div className="text-2xl font-bold text-green-400">48.6%</div>
                                        <div className="text-gray-400 text-sm">Võiduvõimalus värvil</div>
                                    </div>
                                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
                                        <div className="text-2xl font-bold text-yellow-400">97.3%</div>
                                        <div className="text-gray-400 text-sm">RTP (tagastus)</div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Jalus */}
                        <div className="bg-gray-900/50 border-t border-yellow-500/30 p-4 text-center">
                            <p className="text-gray-400 text-sm">
                                Kõik tulemused on juhuslikud ja õiglaselt genereeritud. Edu keerutamisel! 🎡
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
