import { useNavigate } from 'react-router-dom';

export default function LuckyWheelButton() {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate('/lucky-wheel')}
            className="absolute top-full right-0 mt-2 w-14 h-14 rounded-full bg-yellow-400 flex items-center justify-center
                       text-black text-xl shadow-xl transform transition-transform duration-300 hover:scale-110 hover:shadow-2xl z-50"
        >
            🎡
        </button>
    );
}
