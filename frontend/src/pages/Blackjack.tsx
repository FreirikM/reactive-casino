import { Link } from 'react-router-dom'
import PageHeader from "@/components/common/PageHeader.tsx";

export default function Blackjack() {
    return (
        <div className="relative min-h-screen">
            {/* Background image layer with reduced brightness */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat brightness-50"
                style={{
                    backgroundImage: `url(/images/how-to-play-blackjack-lead.jpg)`,
                    zIndex: -1
                }}
            />
            <PageHeader/>
            {/* Tutorial */}
            <div className="relative z-10 p-8">
                <p>
                    Pole kunagi varem Blackjacki mänginud?
                </p>
                <h1>
                    Kaartide väärtused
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
    )
}