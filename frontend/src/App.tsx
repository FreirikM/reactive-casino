import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Admin from './pages/Admin.tsx'
import Blackjack from './pages/Blackjack'
import Rulett from './pages/Rulett'
import Slots from './pages/Slots'
import Dashboard from './pages/Dashboard'
import Leaderboard from "@/pages/Leaderboard";
import Home from './pages/Home.tsx'
import AccountSettings from "./pages/AccountSettings.tsx";
import TalCoin from "@/pages/TalCoin.tsx";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/blackjack" element={<Blackjack />} />
                <Route path="/rulett" element={<Rulett />} />
                <Route path="/slots" element={<Slots />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/account-settings" element={<AccountSettings />} />
                <Route path="/talcoin-clicker" element={<TalCoin />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/Admin" element={<Admin />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App