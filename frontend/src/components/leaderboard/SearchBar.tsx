import { ChangeEvent } from "react";

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
    return (
        <div className="mb-6 w-full max-w-md">
            <input
                type="text"
                placeholder="Otsi mängijat..."
                value={value}
                onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-900/70 border border-yellow-500/40 text-yellow-300 placeholder-yellow-300/50 focus:outline-none focus:border-yellow-400"
            />
        </div>
    );
}
