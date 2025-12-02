/**
 * ProtectedRoute Component
 *
 * Kaitseb lehti, mis vajavad autentimist.
 * Kontrollib tokeni kehtivust ja uuendab seda vajadusel.
 * Kui kasutaja pole sisse loginud või token on aegunud, suunab ta avalehele.
 * 
 * OPTIMEERITUD: Näitab sisu kohe kui token on olemas, valideerib taustal.
 */

import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthService } from '@/services/auth.service'

interface ProtectedRouteProps {
    children: React.ReactNode
}

// Globaalne lipp, et teada kas sessioon on juba valideeritud selle sessiooni jooksul
let sessionValidatedThisSession = false

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const navigate = useNavigate()
    const hasValidated = useRef(false)
    
    // Kiire sünkroonne kontroll - kas token on olemas?
    const token = localStorage.getItem('access_token')
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(
        // Kui token on olemas JA sessioon on juba valideeritud, näita kohe sisu
        token && sessionValidatedThisSession ? true : (token ? null : false)
    )

    useEffect(() => {
        // Kui tokenit pole, suuna kohe avalehele
        if (!token) {
            setIsAuthenticated(false)
            navigate('/')
            return
        }

        // Kui sessioon on juba valideeritud selle sessiooni jooksul, ära valideeri uuesti
        if (sessionValidatedThisSession) {
            setIsAuthenticated(true)
            return
        }

        // Väldi topelt-valideerimist sama komponendi elutsükli jooksul
        if (hasValidated.current) {
            return
        }
        hasValidated.current = true

        // Valideeri sessioon taustal (esimene kord pärast lehe laadimist)
        const validateInBackground = async () => {
            const isValid = await AuthService.validateSession()
            
            if (isValid) {
                sessionValidatedThisSession = true
                setIsAuthenticated(true)
            } else {
                sessionValidatedThisSession = false
                setIsAuthenticated(false)
                navigate('/')
            }
        }

        validateInBackground()

        // Kuula sessiooni aegumise sündmust
        const handleSessionExpired = () => {
            sessionValidatedThisSession = false
            setIsAuthenticated(false)
            navigate('/')
        }
        
        window.addEventListener('auth-session-expired', handleSessionExpired)
        
        return () => {
            window.removeEventListener('auth-session-expired', handleSessionExpired)
        }
    }, [navigate, token])

    // Kui tokenit pole üldse, ära näita midagi (redirect toimub)
    if (!token) {
        return null
    }

    // Kui sessioon on juba valideeritud, näita sisu kohe
    if (sessionValidatedThisSession || isAuthenticated === true) {
        return <>{children}</>
    }

    // Esimene laadimine - näita lühikest laadimist
    // See juhtub ainult esimesel korral pärast lehe refresh'i
    if (isAuthenticated === null) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-[#FFEB00] border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
        )
    }

    // Kui pole autenditud, ei näita midagi (redirect toimub)
    return null
}

/**
 * Tühista sessiooni valideerimise lipp (kasuta logout'i ajal)
 */
export function resetSessionValidation() {
    sessionValidatedThisSession = false
}
