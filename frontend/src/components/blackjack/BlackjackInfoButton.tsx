import { useState } from "react";

type BlackjackInfoButtonProps = {
    title?: string;
    content?: string;
};

export default function BlackJackInfoButton({ title, content }: BlackjackInfoButtonProps = {}) {
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Info-nupp paremas ülanurgas, rohkem allpool */}
            <button
                onClick={() => setOpen(true)}
                className="fixed top-36 right-6 z-50 bg-yellow-400 text-black w-10 h-10 rounded-full
             flex items-center justify-center text-2xl font-bold hover:scale-110 transition-transform shadow-lg"
                title={title || "Pole kunagi varem Blackjacki mänginud?"}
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

                        <h1>
                            {title || "Pole kunagi varem Blackjacki Mänginud?"}
                        </h1>

                        <h1>
                            {content || "Kaartide väärtused"}
                        </h1>
                        <p>
                            Numbrikaart = oma number<br>
                        </br>Pildikaardid (J, Q, K) = 10 punkti<br>
                        </br>Äss = 1 või 11, mis iganes on sulle soodsam
                        </p>
                        <h1>
                            Mängukäik
                        </h1>
                        <p>
                            Mängija ja diiler saavad mõlemad 2 kaarti, 1 diileri kaart on varjatud<br>
                        </br>Sa otsustad:<br>
                        </br> - Hit → võta uus kaart<br>
                        </br> - Stand → jää oma kaartide juurde<br>
                        </br>Kui sinu kaartide summa on suurem kui 21 → kaotad automaatselt<br>
                        </br>Kui oled lõpetanud, mängib diiler: Diiler võtab kaarte kuni 17 punktini
                        </p>
                        <h1>
                            Võidu tingimused
                        </h1>
                        <p>
                            - Kui sinu summa on lähemal 21-le kui diileril<br>
                        </br> - Kui diiler läheb üle 21<br>
                        </br> - Kui saad Äss + 10/pildikaart
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
