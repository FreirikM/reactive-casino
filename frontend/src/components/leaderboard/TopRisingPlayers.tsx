interface RisingPlayer {
    id: number;
    username: string;
    change: number; // mitu kohta tõusis
}

interface Props {
    players: RisingPlayer[];
}

export default function TopRisingPlayers({ players }: Props) {
    return (
        <div className="bg-gray-900/70 backdrop-blur-md p-6 rounded-xl border border-yellow-500/30 shadow-lg mb-10">
            <h3 className="text-2xl font-bold text-yellow-400 mb-4">🚀 Top Rising Players</h3>

            <ul className="space-y-3">
                {players.slice(0, 6).map((player) => (
                    <li
                        key={player.id}
                        className="flex justify-between bg-gray-800/40 px-4 py-3 rounded-lg border border-yellow-500/20"
                    >
                        <span className="text-white font-semibold">{player.username}</span>
                        <span className="text-green-400 font-bold">+{player.change}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
