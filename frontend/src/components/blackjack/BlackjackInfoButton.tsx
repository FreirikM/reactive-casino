/**
 * Blackjack Info Modal Komponent
 * 
 * Kuvab detailse modaalse info akna Blackjack mängu kohta:
 * - Mängureeglid ja juhised
 * - Kaartide väärtused
 * - Mängutegevused (Hit, Stand, Double Down)
 * - Võidu/kaotuse tingimused ja väljamaksed
 * - Näpunäited ja strateegia
 */

interface BlackjackInfoButtonProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function BlackJackInfoButton({ isOpen, onClose }: BlackjackInfoButtonProps) {
    return (
        <>
            {/* Modaalaken - ilmub ainult kui isOpen === true */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999] p-2 sm:p-4 pt-20 sm:pt-24"
                    onClick={onClose}
                >
                    {/* Modaali sisu konteiner */}
                    <div
                        className="relative bg-gradient-to-b from-gray-900 to-gray-800 border-2 border-yellow-500/50 
                            rounded-xl sm:rounded-2xl shadow-2xl max-w-3xl w-full max-h-[calc(100vh-90px)] sm:max-h-[calc(100vh-120px)] overflow-y-auto text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modaali päis - sticky */}
                        <div className="sticky top-0 bg-gradient-to-r from-gray-900 to-gray-800 border-b border-yellow-500/30 p-4 sm:p-6 z-10">
                            <button
                                onClick={onClose}
                                className="absolute top-2 right-2 sm:top-4 sm:right-4 text-yellow-400 text-2xl sm:text-3xl hover:text-white 
                                    transition-colors hover:rotate-90 duration-300"
                            >
                                ✖
                            </button>
                            <h2 className="text-2xl sm:text-3xl font-bold text-yellow-400 mb-2 pr-8">
                                🃏 Kuidas mängida Blackjacki
                            </h2>
                            <p className="text-gray-400 text-xs sm:text-sm">
                                Võida diilerit ja jõua võimalikult lähedale 21-le!
                            </p>
                        </div>

                        {/* Content */}
                        <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-5 md:space-y-6">
                            {/* Mängu eesmärk */}
                            <section className="bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-yellow-500/50">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 flex items-center gap-2">
                                    <span>🎯</span> Mängu eesmärk
                                </h3>
                                <p className="text-gray-200 text-base sm:text-lg">
                                    Saavuta <span className="text-yellow-400 font-bold">21 punkti</span> või ole diilerist <span className="text-yellow-400 font-bold">lähemal 21-le</span> ilma üle minemata!
                                </p>
                            </section>

                            {/* Kuidas mängida */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>🎮</span> Kuidas mängida
                                </h3>
                                <ol className="space-y-2 text-sm sm:text-base text-gray-200">
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">1.</span>
                                        <span>Vali <span className="text-yellow-400 font-semibold">panus</span> (10, 25, 50, 100, 500, 1000 TalCoini)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">2.</span>
                                        <span>Vajuta <span className="text-yellow-400 font-semibold">"Alusta mängu"</span> - saad 2 kaarti, diiler saab samuti 2 (1 varjatud)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">3.</span>
                                        <span>Vali tegevus: <span className="text-green-400">Hit</span>, <span className="text-red-400">Stand</span> või <span className="text-purple-400">Double Down</span></span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400 font-bold">4.</span>
                                        <span>Diiler paljastab oma kaardi ja mängib (võtab kaarte kuni 17-ni)</span>
                                    </li>
                                </ol>
                            </section>

                            {/* Kaartide väärtused */}
                            <section className="bg-gray-800/50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-yellow-500/20">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-3 sm:mb-4 flex items-center gap-2">
                                    <span>🎴</span> Kaartide väärtused
                                </h3>
                                
                                <div className="space-y-2 sm:space-y-3">
                                    {/* Numbrikaardid */}
                                    <div className="bg-gradient-to-r from-blue-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-blue-500/30">
                                        <div className="flex items-center justify-between">
                                            <div className="text-lg sm:text-xl md:text-2xl">2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟</div>
                                            <div className="text-blue-400 font-bold text-sm sm:text-base md:text-lg">= Oma number</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm mt-1">Numbrikaardid on väärt oma numbriga (2-10 punkti)</p>
                                    </div>

                                    {/* Pildikaardid */}
                                    <div className="bg-gradient-to-r from-purple-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-purple-500/30">
                                        <div className="flex items-center justify-between">
                                            <div className="text-lg sm:text-xl md:text-2xl">J Q K</div>
                                            <div className="text-purple-400 font-bold text-sm sm:text-base md:text-lg">= 10 punkti</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm mt-1">Kõik pildikaardid (Jack, Queen, King) on 10 punkti väärt</p>
                                    </div>

                                    {/* Äss */}
                                    <div className="bg-gradient-to-r from-red-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-red-500/30">
                                        <div className="flex items-center justify-between">
                                            <div className="text-lg sm:text-xl md:text-2xl">A</div>
                                            <div className="text-red-400 font-bold text-sm sm:text-base md:text-lg">= 1 või 11 punkti</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm mt-1">Äss loeb automaatselt paremini - 11 kui see ei vii üle 21, muidu 1</p>
                                    </div>
                                </div>
                            </section>

                            {/* Mängutegevused */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>⚡</span> Mängutegevused
                                </h3>
                                <div className="space-y-2 sm:space-y-3">
                                    {/* Hit */}
                                    <div className="bg-gradient-to-r from-green-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-green-500/30">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-2xl">✋</span>
                                            <span className="text-green-400 font-bold text-base sm:text-lg">HIT</span>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Võta veel üks kaart. Kasuta seda, kui su punktisumma on madal ja soovid läheneda 21-le.</p>
                                    </div>

                                    {/* Stand */}
                                    <div className="bg-gradient-to-r from-red-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-red-500/30">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-2xl">🛑</span>
                                            <span className="text-red-400 font-bold text-base sm:text-lg">STAND</span>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Lõpeta oma käik ilma uut kaarti võtmata. Nüüd on diileri kord mängida.</p>
                                    </div>

                                    {/* Double Down */}
                                    <div className="bg-gradient-to-r from-purple-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-purple-500/30">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-2xl">💰</span>
                                            <span className="text-purple-400 font-bold text-base sm:text-lg">DOUBLE DOWN</span>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Kahekordista oma panus, võta täpselt 1 kaart ja lõpeta käik. Kasutatakse hea stardikäe puhul (nt 10 või 11 punkti).</p>
                                    </div>
                                </div>
                            </section>

                            {/* Võidu tingimused ja väljamaksed */}
                            <section className="bg-gray-800/50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-yellow-500/20">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-3 sm:mb-4 flex items-center gap-2">
                                    <span>🏆</span> Võidu tingimused ja väljamaksed
                                </h3>
                                
                                <div className="space-y-2 sm:space-y-3">
                                    {/* Blackjack */}
                                    <div className="bg-gradient-to-r from-yellow-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-yellow-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="font-bold text-sm sm:text-base">🎰 BLACKJACK!</div>
                                            <div className="text-yellow-400 font-bold text-sm sm:text-base md:text-lg">2.5x väljamakse</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Äss + 10-punktiline kaart (10, J, Q, K) esimese 2 kaardiga = Blackjack!</p>
                                    </div>

                                    {/* Tavaline võit */}
                                    <div className="bg-gradient-to-r from-green-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-green-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="font-bold text-sm sm:text-base">✅ Võit</div>
                                            <div className="text-green-400 font-bold text-sm sm:text-base md:text-lg">2x väljamakse</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Sinu käsi on diileri omast parem või diiler läks üle 21 (bust)</p>
                                    </div>

                                    {/* Viik */}
                                    <div className="bg-gradient-to-r from-blue-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-blue-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="font-bold text-sm sm:text-base">🤝 Viik (Push)</div>
                                            <div className="text-blue-400 font-bold text-sm sm:text-base md:text-lg">1x tagasi</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Sama punktisumma diileriga - saad panuse tagasi</p>
                                    </div>

                                    {/* Kaotus */}
                                    <div className="bg-gradient-to-r from-red-900/30 to-transparent p-2 sm:p-3 rounded-lg border border-red-500/30">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="font-bold text-sm sm:text-base">❌ Kaotus</div>
                                            <div className="text-red-400 font-bold text-sm sm:text-base md:text-lg">0x kaotad panuse</div>
                                        </div>
                                        <p className="text-gray-300 text-xs sm:text-sm">Diileri käsi on parem või läksid üle 21 (bust)</p>
                                    </div>
                                </div>
                            </section>

                            {/* Diileri reeglid */}
                            <section className="bg-gradient-to-r from-red-900/20 to-red-800/20 rounded-lg sm:rounded-xl p-3 sm:p-4 border-2 border-red-500/50">
                                <h3 className="text-lg sm:text-xl font-bold text-red-400 mb-2 flex items-center gap-2">
                                    <span>🎩</span> Diileri reeglid
                                </h3>
                                <ul className="space-y-1 text-sm sm:text-base text-gray-200">
                                    <li className="flex gap-2">
                                        <span className="text-red-400">•</span>
                                        <span>Diiler <span className="text-red-400 font-semibold">peab võtma</span> kaarte kuni 17 punktini</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-red-400">•</span>
                                        <span>Diiler <span className="text-red-400 font-semibold">peab jääma</span> 17 või rohkem puhul</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-red-400">•</span>
                                        <span>Diiler ei tee strateegilisi otsuseid - järgib rangelt reegleid</span>
                                    </li>
                                </ul>
                            </section>

                            {/* Näpunäited ja strateegia */}
                            <section>
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3 flex items-center gap-2">
                                    <span>💡</span> Näpunäited ja strateegia
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span><span className="text-green-400 font-semibold">HIT</span> kui sul on alla 12 punkti (madal risk)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span><span className="text-red-400 font-semibold">STAND</span> kui sul on 17 või rohkem (kõrge bust risk)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span><span className="text-purple-400 font-semibold">DOUBLE DOWN</span> kui sul on 10 või 11 punkti (hea võimalus saada 20-21)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Vaata diileri nähtavat kaarti - kui tal on 6 või vähem, võib ta kergelt üle minna</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Kui diileril on näha Äss või 10, ole ettevaatlik - tal võib olla Blackjack</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Alusta väiksemate panustega kuni saad mängu tunde kätte</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="text-yellow-400">•</span>
                                        <span>Mängi vastutustundlikult ja naudi mängu!</span>
                                    </li>
                                </ul>
                            </section>

                            {/* Terminid */}
                            <section className="text-center">
                                <h3 className="text-lg sm:text-xl font-bold text-yellow-400 mb-2 sm:mb-3">📚 Terminid</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left text-xs sm:text-sm">
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <span className="text-yellow-400 font-semibold">Bust:</span> <span className="text-gray-300">Üle 21 punkti</span>
                                    </div>
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <span className="text-yellow-400 font-semibold">Push:</span> <span className="text-gray-300">Viik diileriga</span>
                                    </div>
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <span className="text-yellow-400 font-semibold">Natural:</span> <span className="text-gray-300">Blackjack esimese 2 kaardiga</span>
                                    </div>
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <span className="text-yellow-400 font-semibold">Soft hand:</span> <span className="text-gray-300">Käsi Ässiga (paindlik väärtus)</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Jalus */}
                        <div className="bg-gray-900/50 border-t border-yellow-500/30 p-3 sm:p-4 text-center">
                            <p className="text-gray-400 text-xs sm:text-sm">
                                Kõik mängud on õiglaselt arvutatud serveris. Edu ja head õnne! 🃏
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
