import { useEffect, useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";


interface Player {
    id: number;
    username: string;
    talcoins: number;
    biggestWin: number;
    monthlyBiggestWin: number;
    positionChange?: number;
}

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="🔍 Otsi mängijat..."
            className="bg-gray-900/70 border border-yellow-500/40 text-yellow-300 px-4 py-2 rounded-lg w-full max-w-xs focus:outline-none"
        />
    );
}

function RisingPlayers({ players }: { players: Player[] }) {
    const rising = [...players]
        .filter((p) => p.positionChange && p.positionChange > 0)
        .sort((a, b) => (b.positionChange ?? 0) - (a.positionChange ?? 0))
        .slice(0, 6);

    return (
        <div className="bg-gray-900/60 border border-yellow-500/30 rounded-xl p-6 shadow-xl mt-10">
            <h3 className="text-2xl font-bold text-yellow-300 mb-4">⬆️ Top Rising Players</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rising.map((p) => (
                    <div
                        key={p.id}
                        className="bg-black/50 border border-yellow-500/20 rounded-lg p-4 shadow-md"
                    >
                        <p className="text-lg font-semibold text-white">{p.username}</p>
                        <p className="text-green-400 font-bold">+{p.positionChange} kohta tõusnud</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function LeaderboardStats({ players }: { players: Player[] }) {
    if (players.length === 0) return null;

    const topRiser = players.reduce((best, p) =>
        (p.positionChange ?? 0) > (best.positionChange ?? 0) ? p : best
    );

    const topDrop = players.reduce((worst, p) =>
        (p.positionChange ?? 0) < (worst.positionChange ?? 0) ? p : worst
    );

    return (
        <div className="bg-gray-900/60 border border-yellow-500/30 rounded-xl p-6 shadow-xl mt-12">
            <h3 className="text-2xl font-bold text-yellow-300 mb-6">📊 Monthly Highlights</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-black/40 border border-yellow-500/20 rounded-lg p-6 text-center">
                    <p className="text-yellow-400 text-sm mb-2">Kuu parim tõusja</p>
                    <p className="text-xl font-bold text-green-400">{topRiser.username} (+{topRiser.positionChange})</p>
                </div>

                <div className="bg-black/40 border border-yellow-500/20 rounded-lg p-6 text-center">
                    <p className="text-yellow-400 text-sm mb-2">Kuu suurim kukkuja</p>
                    <p className="text-xl font-bold text-red-400">{topDrop.username} ({topDrop.positionChange})</p>
                </div>
            </div>
        </div>
    );
}

/* ------------------ MAIN PAGE ------------------ */
export default function Leaderboard() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [sortBy, setSortBy] = useState<"talcoins" | "biggestWin" | "monthlyBiggestWin">("talcoins");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const mockData: Player[] = [
            {
                id: 1,
                username: "Mängur1",
                talcoins: 53400,
                biggestWin: 25000,
                monthlyBiggestWin: 12000,
                positionChange: 4
            },
            {
                id: 2,
                username: "BlackjackBoss",
                talcoins: 47000,
                biggestWin: 20000,
                monthlyBiggestWin: 15000,
                positionChange: 3
            },
            {
                id: 3,
                username: "RulettLegend",
                talcoins: 42000,
                biggestWin: 18000,
                monthlyBiggestWin: 14000,
                positionChange: 2
            }
        ];

        setPlayers(mockData);
    }, []);

    const filteredPlayers = players.filter((p) =>
        p.username.toLowerCase().includes(search.toLowerCase())
    );

    const sortedPlayers = [...filteredPlayers].sort((a, b) => {
        if (sortBy === "talcoins") return b.talcoins - a.talcoins;
        if (sortBy === "biggestWin") return b.biggestWin - a.biggestWin;
        return b.monthlyBiggestWin - a.monthlyBiggestWin;
    });

    return (
        <div
            className="min-h-screen bg-cover bg-center bg-no-repeat text-yellow-400 relative flex flex-col"
            style={{ backgroundImage: "url('/images/LeaderBoard.png')" }}
        >
            <div className="absolute inset-0 bg-black/60 z-0"></div>

            <PageHeader />

            <div className="container mx-auto px-6 py-10 max-w-[1400px] pt-24 flex-1 relative z-10">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                    <h2 className="text-3xl font-bold text-white">🏆 Leaderboard</h2>

                    <SearchBar value={search} onChange={setSearch} />

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-gray-900 text-yellow-300 border border-yellow-500/50 px-4 py-2 rounded-lg focus:outline-none"
                    >
                        <option value="talcoins">TalCoins</option>
                        <option value="biggestWin">Biggest Win</option>
                        <option value="monthlyBiggestWin">Current Month Biggest Win</option>
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border border-yellow-500/30 bg-gray-900/60 backdrop-blur-md shadow-xl">
                    <table className="min-w-full text-left text-yellow-300">
                        <thead className="bg-gray-800/40 border-b border-yellow-500/30">
                        <tr>
                            <th className="p-3">Koht</th>
                            <th className="p-3">Mängija</th>
                            <th className="p-3">Biggest Win</th>
                            <th className="p-3">Current Month Biggest Win</th>
                            <th className="p-3">TalCoins</th>
                        </tr>
                        </thead>

                        <tbody>
                        {sortedPlayers.map((player, index) => (
                            <tr key={player.id} className="border-b border-yellow-500/20 hover:bg-yellow-500/10">
                                <td className="p-3 font-bold text-white">#{index + 1}</td>
                                <td className="p-3">{player.username}</td>
                                <td className="p-3">{player.biggestWin.toLocaleString()}</td>
                                <td className="p-3">{player.monthlyBiggestWin.toLocaleString()}</td>
                                <td className="p-3">{player.talcoins.toLocaleString()}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Rising players */}
                <RisingPlayers players={players} />

                {/* Monthly Highlights */}
                <LeaderboardStats players={players} />

                {/* WEEKLY CHALLENGE */}
                <div className="mt-10 bg-black/60 backdrop-blur-md border border-yellow-500/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-white mb-4">🔥 Weekly Challenge</h2>

                    <ul className="list-disc list-inside space-y-2 text-yellow-300">
                        <li>Tee 5 järjestikust võitu ruletis</li>
                        <li>Võida üle 5000 TalCoini ühe päevaga</li>
                        <li>Tee Blackjackis Perfect Pair</li>
                    </ul>

                    <p className="mt-3 text-sm text-gray-300">
                        Täida väljakutsed ja saa auhindu: XP, TalCoins, eribadge&apos;id.
                    </p>
                </div>

                {/*  MONTHLY CHALLENGE */}
                <div className="mt-6 bg-black/60 backdrop-blur-md border border-yellow-500/30 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-bold text-white mb-4">🏅 Monthly Challenge</h2>

                    <ul className="list-disc list-inside space-y-2 text-yellow-300">
                        <li>Kogu kuu jooksul 50 000+ TalCoini</li>
                        <li>Saavuta vähemalt 10 suurvõitu (10k+)</li>
                        <li>Püsi top 10 Leaderboardis 7 päeva järjest</li>
                    </ul>

                    <p className="mt-3 text-sm text-gray-300">
                        Auhinnad: eksklusiivne profiilibränding, suured TalCoin boonused ja kuu MVP tiitel.
                    </p>
                </div>
            </div>

            <BottomTicker />
        </div>
    );
}
