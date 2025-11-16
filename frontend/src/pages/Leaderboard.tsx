import { useEffect, useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import BottomTicker from "@/components/common/BottomTicker";

interface Player {
    id: number;
    username: string;
    talcoins: number;
    biggestWin: number;
    monthlyBiggestWin: number;
}

export default function Leaderboard() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [sortBy, setSortBy] = useState<"talcoins" | "biggestWin" | "monthlyBiggestWin">("talcoins");

    useEffect(() => {
        const mockData: Player[] = [
            { id: 1, username: "Mängur1", talcoins: 53400, biggestWin: 25000, monthlyBiggestWin: 12000 },
            { id: 2, username: "BlackjackBoss", talcoins: 47000, biggestWin: 20000, monthlyBiggestWin: 15000 },
            { id: 3, username: "RulettLegend", talcoins: 42000, biggestWin: 18000, monthlyBiggestWin: 14000 },
        ];
        setPlayers(mockData);
    }, []);

    // Sorteeri mängijad dropdowni järgi
    const sortedPlayers = [...players].sort((a, b) => {
        if (sortBy === "talcoins") return b.talcoins - a.talcoins;
        if (sortBy === "biggestWin") return b.biggestWin - a.biggestWin;
        return b.monthlyBiggestWin - a.monthlyBiggestWin;
    });

    return (
        <div className="min-h-screen bg-black text-yellow-400 relative flex flex-col">
            <PageHeader />

            <div className="container mx-auto px-6 py-10 max-w-[1400px] pt-24 flex-1">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white">🏆 Leaderboard</h2>

                    {/* 🔥 Sort dropdown */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-gray-900 text-yellow-300 border border-yellow-500/50 px-4 py-2 rounded-lg focus:outline-none"
                    >
                        <option value="talcoins">
                            {sortBy === "talcoins" ? "Sort: TalCoins" : "TalCoins"}
                        </option>

                        <option value="biggestWin">
                            {sortBy === "biggestWin" ? "Sort: Biggest Win" : "Biggest Win"}
                        </option>

                        <option value="monthlyBiggestWin">
                            {sortBy === "monthlyBiggestWin" ? "Sort: Current Month Biggest Win" : "Current Month Biggest Win"}
                        </option>
                    </select>
                </div>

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
            </div>

            <BottomTicker />
        </div>
    );
}
