/**
 * ProtectedRoute Component
 *
 * Kaitseb lehti, mis vajavad autentimist.
 * Kontrollib tokeni kehtivust ja uuendab seda vajadusel.
 * Kui kasutaja pole sisse loginud või token on aegunud, suunab ta avalehele.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthService } from '@/services/auth.service'

interface ProtectedRouteProps {
    children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
    const navigate = useNavigate()

    useEffect(() => {
        // Kontrolli kas kasutaja on sisse logitud JA token kehtib
        const checkAuth = async () => {
            const token = localStorage.getItem('access_token')

            // Kui tokenit pole, suuna kohe avalehele
            if (!token) {
                setIsAuthenticated(false)
                navigate('/')
                return
            }

            // Valideeri sessioon (kontrollib tokeni kehtivust, uuendab vajadusel)
            const isValid = await AuthService.validateSession()
            
            if (isValid) {
                setIsAuthenticated(true)
            } else {
                setIsAuthenticated(false)
                // Suuna avalehele kui sessioon on aegunud
                navigate('/')
            }
        }

        checkAuth()

        // Kuula sessiooni aegumise sündmust
        const handleSessionExpired = () => {
            setIsAuthenticated(false)
            navigate('/')
        }
        
        window.addEventListener('auth-session-expired', handleSessionExpired)
        
        return () => {
            window.removeEventListener('auth-session-expired', handleSessionExpired)
        }
    }, [navigate])

    // Laadimise ajal näita laadimisekraani
    if (isAuthenticated === null) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-[#FFEB00] border-t-transparent rounded-full animate-spin"></div>
                    <div className="text-lg text-gray-300">Sessiooni kontrollimine...</div>
                </div>
            </div>
        )
    }

    // Kui autenditud, näita sisu
    if (isAuthenticated) {
        return <>{children}</>
    }

    // Kui pole autenditud, ei näita midagi (redirect toimub useEffect'is)
    return null
}
