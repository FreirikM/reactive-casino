import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Blackjack from './pages/Blackjack'
import Rulett from './pages/Rulett'
import Slots from './pages/Slots'
import LoginModal from "@/components/common/LoginModal.tsx";
import RegisterModal from "@/components/common/RegisterModal.tsx";
import Dashboard from './pages/Dashboard'
import {useState} from "react";

function App() {
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [isRegisterOpen, setIsRegisterOpen] = useState(false)

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Home onLoginClick={() => setIsLoginOpen(true)} onRegisterClick={() => setIsRegisterOpen(true)} />}
                />
                <Route
                    path="/home"
                    element={<Home onLoginClick={() => setIsLoginOpen(true)} onRegisterClick={() => setIsRegisterOpen(true)} />}
                />
                <Route path="/blackjack" element={<Blackjack />} />
                <Route path="/rulett" element={<Rulett />} />
                <Route path="/slots" element={<Slots />} />
                <Route path="/dashboard" element={<Dashboard />} />
            </Routes>

            {/* Modals at App level - will render as overlay */}
            <LoginModal
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
            />
            <RegisterModal
                isOpen={isRegisterOpen}
                onClose={() => setIsRegisterOpen(false)}
            />
        </BrowserRouter>
    )
}

export default App