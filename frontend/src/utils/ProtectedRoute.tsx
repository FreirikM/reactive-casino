/**
 * ProtectedRoute Component
 *
 * Kaitseb lehti, mis vajavad autentimist.
 * Kui kasutaja pole sisse loginud, suunab ta avalehele.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface ProtectedRouteProps {
    children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
    const navigate = useNavigate()

    useEffect(() => {
        // Kontrolli kas kasutaja on sisse logitud
        const checkAuth = () => {
            const userData = localStorage.getItem('user')
            const token = localStorage.getItem('access_token')

            if (userData && token) {
                setIsAuthenticated(true)
            } else {
                setIsAuthenticated(false)
                // Suuna avalehele kui pole sisse logitud
                navigate('/')
            }
        }

        checkAuth()
    }, [navigate])

    // Laadimise ajal näita tühja ekraani
    if (isAuthenticated === null) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
            <div className="text-xl">Laadimine...</div>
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