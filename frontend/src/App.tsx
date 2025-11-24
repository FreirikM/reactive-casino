import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Blackjack from './pages/Blackjack'
import Rulett from './pages/roulette'
import Slots from './pages/Slots'
import Dashboard from './pages/Dashboard'
import Leaderboard from "@/pages/Leaderboard";
import Tips from "@/pages/Tips.tsx";
import Home from './pages/Home.tsx'
import AccountSettings from "./pages/AccountSettings.tsx";
import TalCoin from "@/pages/TalCoin.tsx";
import { GameConfigService } from '@/services/gameConfig.service'

function App() {
    // Load static game configuration (upgrades, levels) on app launch
    useEffect(() => {
        GameConfigService.initialize().catch(console.error)
    }, [])

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/blackjack" element={<Blackjack />} />
                <Route path="/roulette" element={<Rulett />} />
                <Route path="/slots" element={<Slots />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/account-settings" element={<AccountSettings />} />
                <Route path="/talcoin-clicker" element={<TalCoin />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/tips" element={<Tips />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App