import type { Config } from "tailwindcss";

export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'deep-navy': '#000957',
                'royal-blue': '#344CB7',
                'sky-blue': '#577BC1',
                'gold': '#FFEB00',
            },
            fontFamily: {
                'orbitron': ['Orbitron', 'monospace'],
                'rajdhani': ['Rajdhani', 'sans-serif'],
                'exo': ['Exo 2', 'sans-serif'],
            },
        },
    },
    plugins: [],
} satisfies Config;