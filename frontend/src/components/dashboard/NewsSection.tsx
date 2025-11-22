import { Link } from "react-router-dom";

const newsArticles = [
    {
        id: 1,
        title: "Uued mängud on nüüd saadaval!",
        description: "Avasta meie uusimad ruleti mäng ja võida suuri auhindu.",
        date: "21.11.2025",
        imageUrl: "/images/Roulette.png",
        link: "/roulette",
        buttonText: "Ava mäng"
    },
    {
        id: 2,
        title: "Viimased turniiri tulemused",
        description: "Tutvu eelmise nädala võitjatega ja plaani oma järgmine mängustrateegia.",
        date: "20.11.2025",
        imageUrl: "/images/Winner.png",
        link: "/leaderboard",
        buttonText: "Ava Leaderboard"
    },
    {
        id: 3,
        title: "Mängu näpunäited ja strateegiad",
        description: "Loe meie ekspertide nõuandeid, et suurendada oma võiduvõimalusi.",
        date: "19.11.2025",
        imageUrl: "/images/TipsnTricks.png",
        link: "/Tips",
        buttonText: "Ava Soovitused"
    }
];

export default function NewsSection() {
    return (
        <div className="mt-10">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#FFEB00] mb-6 text-center">
                Viimased uudised
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {newsArticles.map(article => (
                    <div
                        key={article.id}
                        className="bg-black/40 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-4 sm:p-6 hover:scale-105 transition-transform shadow-lg flex flex-col"
                    >
                        <img
                            src={article.imageUrl}
                            alt={article.title}
                            className="rounded-lg mb-4 w-full h-40 object-cover"
                        />
                        <h4 className="text-lg sm:text-xl font-semibold mb-2">{article.title}</h4>
                        <p className="text-gray-200 text-sm sm:text-base mb-2">{article.description}</p>
                        <span className="text-[#FFEB00]/80 text-xs mb-4">{article.date}</span>

                        <Link
                            to={article.link}
                            className="mt-auto inline-block bg-[#FFEB00] text-black font-semibold py-2 px-4 rounded hover:bg-yellow-400 transition-colors text-center"
                        >
                            {article.buttonText} {/* siia tuleb iga uudise nupu tekst */}
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
