import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Blackjack from './pages/Blackjack'
import Rulett from './pages/Rulett'
import Slots from './pages/Slots'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/blackjack" element={<Blackjack />} />
                <Route path="/rulett" element={<Rulett />} />
                <Route path="/slots" element={<Slots />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App