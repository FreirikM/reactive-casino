import { Link } from "react-router-dom";
import PageHeader from "@/components/common/PageHeader.tsx";
import BottomTicker from "@/components/common/BottomTicker.tsx";

export default function Tips() {
    return (
        <div
            className="min-h-screen bg-cover bg-center bg-no-repeat relative text-white"
            style={{ backgroundImage: "url(/images/Tips.png)" }}
        >
            <div className="absolute top-0 left-0 w-full z-50">
                <PageHeader />
            </div>

            {/* Headeri all tühi ruum */}
            <div className="h-16 sm:h-20 md:h-24 lg:h-28 w-full" />

            {/* Sisu */}
            <div className="relative z-10 p-6 sm:p-12 pb-32">
                <h1 className="text-3xl sm:text-4xl font-bold text-[#FFEB00] mb-8 text-center">
                    Mängu Soovitused ja Strateegiad
                </h1>

                {/* Blackjack */}
                <section className="mb-8 bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-semibold mb-3 text-[#FFEB00]">Blackjack</h2>
                    <p className="mb-2">
                        <strong>Hi-Lo meetod (Card Counting):</strong>
                        Loed kaarte, et hinnata, millal sul on eelis maja ees. Kuigi see ei garanteeri võitu, aitab see teha informeeritud panuseid.
                    </p>
                    <p className="mb-2">Iga kaart saab väärtuse:</p>
                    <ul className="list-disc list-inside mb-2">
                        <li>2–6: +1</li>
                        <li>7–9: 0</li>
                        <li>10–A: -1</li>
                    </ul>
                    <p className="mb-2">
                        Positiivne kogusumma = rohkem kõrgeid kaarte alles → suurenda panuseid.
                        Negatiivne kogusumma = rohkem madalaid kaarte alles → maja eelis suurem → vähenda panuseid.
                    </p>
                    <p className="mb-2">Kuidas kasutada:</p>
                    <ul className="list-disc list-inside mb-2">
                        <li>Alusta iga mängu alguses 0 kogusummaga.</li>
                        <li>Igale jagatud kaardile lisa või lahuta vastavalt tabelile.</li>
                        <li>Kui kasutad mitut kaardipakki, arvuta true count (kogusumma jagatud järelejäänud pakkide arvuga).</li>
                    </ul>
                    <p className="mb-2">
                        Näpunäited: harjuta kodus aeglaselt, jälgi panuseid.
                    </p>
                </section>

                {/* Roulette */}
                <section className="mb-8 bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-semibold mb-3 text-[#FFEB00]">Roulette</h2>
                    <p className="mb-2">Ruletis strateegiad aitavad hallata panuseid, kuid ei taga võitu:</p>
                    <ul className="list-disc list-inside mb-2">
                        <li><strong>Martingale:</strong> kahekordista panus pärast kaotust, et võidu korral tagasi teenida.</li>
                        <li><strong>Fibonacci:</strong> kasuta Fibonacci jada kaotuste korral; võidu korral liigu tagasi kaks sammu.</li>
                        <li>Eelista must/roosa või paaritu/paaris panuseid, mitte üksikuid numbreid.</li>
                        <li>D’Alembert: panus suureneb 1 ühiku võrra kaotuse korral ja väheneb 1 ühiku võrra võidu korral.</li>
                        <li>Labouchere: sead endale sihtkasumi ja panustad jada järgi, eemaldades panustatud ühikud pärast võitu.</li>
                        <li>Määra eelarve ja järgi seda rangelt.</li>
                    </ul>
                    <p className="mb-2">
                        Pane tähele: ruletil on alati maja eelis. Strateegiad aitavad hallata riski, mitte garanteerida võitu.
                    </p>
                </section>

                {/* Slots */}
                <section className="mb-8 bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-semibold mb-3 text-[#FFEB00]">Slots</h2>
                    <p className="mb-2">
                        Slots on juhuslik, kuid saad hallata oma eelarvet ja suurendada mängukogemust:
                    </p>
                    <ul className="list-disc list-inside mb-2">
                        <li>Sea selge limiit ja järgi seda.</li>
                        <li>Vali slotid kõrge RTP protsendiga.</li>
                        <li>Kasutage boonuseid ja tasuta spinne maksimaalselt ära.</li>
                        <li>Proovi tasuta slotte enne pärisraha panustamist.</li>
                        <li>Pööra tähelepanu jackpoti tüüpi – progressiivne jackpot = suurem risk.</li>
                    </ul>
                </section>

                <section className="mb-8 bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-semibold mb-3 text-[#FFEB00]">Mänguterminid</h2>
                    <ul className="list-disc list-inside mb-2">
                        <li><strong>Blackjack:</strong> Hit, Stand, Double Down, Split</li>
                        <li><strong>Roulette:</strong> Inside bet, Outside bet, Straight up, Red/Black</li>
                        <li><strong>Slots:</strong> RTP, Jackpot, Multiplier</li>
                    </ul>
                    <p className="text-sm text-gray-200">
                        Väga kasulik algajatele, et mõista mänguterminoloogiat ja teha teadlikumaid otsuseid.
                    </p>
                </section>

                {/* Tagasi Dashboardile nupp */}
                <div className="text-center mt-8">
                    <Link
                        to="/dashboard"
                        className="inline-block bg-[#FFEB00] text-black font-semibold py-2 px-6 rounded hover:bg-yellow-400 transition-colors relative z-20"
                    >
                        Tagasi Dashboardile
                    </Link>
                </div>
            </div>

            <div className="fixed bottom-0 w-full z-0 pointer-events-none">
                <BottomTicker />
            </div>
        </div>
    );
}
