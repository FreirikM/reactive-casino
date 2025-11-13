/**
 * Slots Info Nupp Komponent
 * 
 * Kuvab kollase küsimärgi nupu, mis avab modaalse info akna.
 * Modaal sisaldab detailset infot slots mängu kohta:
 * - Mängureeglid ja juhised
 * - Võidukombinatsioonid koos tõenäosustega
 * - RTP statistikat
 * - Kasulikke näpunäiteid
 */

import { useState } from "react";

export default function SlotsInfoButton() {
    // Hoiab modaali seisundit (avatud/suletud)
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Info-nupp paremas ülanurgas - kollane küsimärk */}
            <button
                onClick={() => setOpen(true)}
                className="fixed top-24 sm:top-28 md:top-36 right-4 sm:right-6 z-50 bg-yellow-400 text-black w-10 h-10 sm:w-12 sm:h-12 rounded-full
                    flex items-center justify-center text-xl sm:text-2xl font-bold hover:scale-110 transition-transform 
                    shadow-lg hover:shadow-yellow-400/50"
                title="Kuidas mängida Slotse"
            >
                ?
            </button>

            {/* Modaalaken - ilmub ainult kui open === true */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-2 sm:p-4 pt-20 sm:pt-24"
                    onClick={() => setOpen(false)} // Sulge modaal kui klikitakse taustale
                >
                    {/* Modaali sisu konteiner - pt-20/24 tagab, et see ei lähe header'i alla */}
                    <div
                        className="relative bg-gradient-to-b from-gray-900 to-gray-800 border-2 border-yellow-500/50 
                            rounded-xl sm:rounded-2xl shadow-2xl max-w-3xl w-full max-h-[calc(100vh-90px)] sm:max-h-[calc(100vh-120px)] overflow-y-auto text-white"
                        onClick={(e) => e.stopPropagation()} // Takista modaali sulgemist kui klikitakse modaali sisule
                    >
                        {/* Modaali päis - sticky, et jääks nähtavaks keerimisel */}
                        <div className="sticky top-0 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-yellow-500/30 p-4 sm:p-6 z-10">
                            <button
                                onClick={() => setOpen(false)}
                                className="absolute top-2 right-2 sm:top-4 sm:right-4 text-yellow-400 text-2xl sm:text-3xl hover:text-white 
                                    transition-colors hover:rotate-90 duration-300"
                            >
                                ✖
                            </button>
                            <h2 className="text-2xl sm:text-3xl font-bold text-yellow-400 mb-2 pr-8">
                                🎰 Kuidas mängida Slotse
                            </h2>
                            <p className="text-gray-400 text-xs sm:text-sm">
                                Õnnemäng koos õiglase võiduvõimalusega
                            </p>
                        </div>

                        {/* Content */}
                        <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-5 md:space-y-6">
                            {/* How to Play */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>🎮</span> Kuidas mängida
                                </h3>
                                <ol className="space-y-2 text-sm sm:text-base text-gray-200">
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">1.</span>
                                        <span>Vali <span className="text-yellow-400 font-semibold">panus</span> alt (5, 10, 20, 50, 100, 1000 TalCoini)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">2.</span>
                                        <span>Vajuta <span className="text-yellow-400 font-semibold">kang</span> või kasuta Auto Spin</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">3.</span>
                                        <span>Vaata tulemust - <span className="text-green-400">võidusümbolid alguses</span> = võit!</span>
                                    </li>
                                </ol>
                            </section>

                            {/* Võidukombinatsioone - kõik võimalikud tulemused koos tõenäosustega */}
                            <section className="bg-gray-800/50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-yellow-500/20">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-3 sm:mb-4 flex items-center gap-2">
                                    <span>🏆</span> Võidukombinatsioonid
                                </h3>
                                
                                <div className="space-y-2 sm:space-y-3">
                                    {/* Jackpot - parim võimalik tulemus (10x) */}
                                    <div className="bg-gradient-to-r from-yellow-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-yellow-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">💎💎💎💎💎</div>
                                            <div className="text-right">
                                                <div className="text-yellow-400 font-bold text-sm sm:text-base md:text-lg">10x JACKPOT!</div>
                                                <div className="text-gray-400 text-xs">1.5% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Kõik 5 sümbolit samad</p>
                                    </div>

                                    {/* Suur Võit - esimesed 4 sümbolit samad (5x) */}
                                    <div className="bg-gradient-to-r from-orange-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-orange-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">🍒🍒🍒🍒⭐</div>
                                            <div className="text-right">
                                                <div className="text-orange-400 font-bold text-sm sm:text-base md:text-lg">5x Suur võit</div>
                                                <div className="text-gray-400 text-xs">2.5% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Esimesed 4 sümbolit samad</p>
                                    </div>

                                    {/* Hea Võit - esimesed 3 sümbolit samad (3x) */}
                                    <div className="bg-gradient-to-r from-green-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-green-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">⭐⭐⭐🍉🍋</div>
                                            <div className="text-right">
                                                <div className="text-green-400 font-bold text-sm sm:text-base md:text-lg">3x Hea võit</div>
                                                <div className="text-gray-400 text-xs">4% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Esimesed 3 sümbolit samad</p>
                                    </div>

                                    {/* Keskmine Võit - 3 sümbolit hajali (2x) */}
                                    <div className="bg-gradient-to-r from-blue-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-blue-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">🍋⭐🍋🍋💎</div>
                                            <div className="text-right">
                                                <div className="text-blue-400 font-bold text-sm sm:text-base md:text-lg">2x Keskmine võit</div>
                                                <div className="text-gray-400 text-xs">9% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">3 sümbolit kokku (hajali)</p>
                                    </div>

                                    {/* Väike Võit - esimesed 2 sümbolit samad (1.5x) */}
                                    <div className="bg-gradient-to-r from-purple-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-purple-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">💎💎🍉⭐🍒</div>
                                            <div className="text-right">
                                                <div className="text-purple-400 font-bold text-sm sm:text-base md:text-lg">1.5x Väike võit</div>
                                                <div className="text-gray-400 text-xs">27% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Esimesed 2 sümbolit samad</p>
                                    </div>

                                    {/* Kaotus - esimesed 2 sümbolit erinevad (0x) */}
                                    <div className="bg-gradient-to-r from-red-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-red-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-lg sm:text-xl md:text-2xl">🍒🍋🍉⭐💎</div>
                                            <div className="text-right">
                                                <div className="text-red-400 font-bold text-sm sm:text-base md:text-lg">0x Kaotus</div>
                                                <div className="text-gray-400 text-xs">56% võimalus</div>
                                            </div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Esimesed 2 sümbolit erinevad</p>
                                    </div>
                                </div>
                            </section>

                            {/* Peamine reegel - lihtne meeldetuletus */}
                            <section className="bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-yellow-500/50">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 flex items-center gap-2">
                                    <span>💡</span> Peamine reegel
                                </h3>
                                <p className="text-gray-200 text-base sm:text-lg">
                                    Vaata <span className="text-yellow-400 font-bold">esimesi sümboleid</span>!
                                </p>
                                <ul className="mt-2 space-y-1 text-sm sm:text-base text-gray-300">
                                    <li>✅ Esimesed 2 samad → <span className="text-green-400">Võit!</span></li>
                                    <li>❌ Esimesed 2 erinevad → <span className="text-red-400">Kaotus</span></li>
                                </ul>
                            </section>

                            {/* Statistika - üldised numbrid mängu kohta */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>📊</span> Statistika
                                </h3>
                                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                    <div className="bg-gray-800/50 rounded-lg p-2 sm:p-3 border border-gray-700">
                                        <div className="text-xl sm:text-2xl font-bold text-green-400">44%</div>
                                        <div className="text-gray-400 text-xs sm:text-sm">Võiduvõimalus</div>
                                    </div>
                                    <div className="bg-gray-800/50 rounded-lg p-2 sm:p-3 border border-gray-700">
                                        <div className="text-xl sm:text-2xl font-bold text-yellow-400">98%</div>
                                        <div className="text-gray-400 text-xs sm:text-sm">RTP (tagastus)</div>
                                    </div>
                                </div>
                                <p className="text-gray-400 text-xs sm:text-sm mt-2 sm:mt-3">
                                    RTP = Return to Player. Keskmiselt saad tagasi 98 TalCoini iga 100 TalCoini panuse kohta (pikaajalises plaanis).
                                </p>
                            </section>

                            {/* Näpunäited - kasulikud soovitused mängijatele */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>💰</span> Näpunäited
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Alusta väiksema panusega, et saada aru mängu rütmist</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Auto Spin on mugav, aga jälgi oma saldot!</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Ära unusta - see on õnnemäng, võidud ei ole garanteeritud</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Mängi vastutustundlikult ja naudi protsessi!</span>
                                    </li>
                                </ul>
                            </section>

                            {/* Sümbolid - kõik mängus kasutatavad emojid */}
                            <section className="text-center">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3">🎨 Sümbolid</h3>
                                <div className="flex justify-center gap-2 sm:gap-3 md:gap-4 text-2xl sm:text-3xl md:text-4xl">
                                    <span title="Kirsid">🍒</span>
                                    <span title="Sidrun">🍋</span>
                                    <span title="Arbuus">🍉</span>
                                    <span title="Täht">⭐</span>
                                    <span title="Teemant">💎</span>
                                    <span title="Seitse">7️⃣</span>
                                </div>
                            </section>
                        </div>

                        {/* Jalus - lõplik sõnum õigluse kohta */}
                        <div className="bg-gray-900/50 border-t border-yellow-500/30 p-3 sm:p-4 text-center">
                            <p className="text-gray-400 text-xs sm:text-sm">
                                Kõik võidud ja kaotused on õiglaselt arvutatud serveris. Edu mängides! 🎰
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
