import { ReactNode } from "react";

interface GameStrategyCardProps {
    title: string;
    icon: ReactNode;
    children: ReactNode;
    color?: string; // e.g. "text-yellow-400"
}

export default function GameStrategyCard({ title, icon, children, color = "text-[#FFEB00]" }: GameStrategyCardProps) {
    return (
        <section className="bg-black/60 backdrop-blur-md border border-[#FFEB00]/30 rounded-xl p-6 shadow-lg h-full transition-transform hover:scale-[1.01] duration-300">
            <div className="flex items-center gap-3 mb-4">
                <div className={`text-3xl ${color}`}>{icon}</div>
                <h2 className={`text-2xl font-bold ${color}`}>{title}</h2>
            </div>
            <div className="text-gray-200 space-y-3">
                {children}
            </div>
        </section>
    );
}

