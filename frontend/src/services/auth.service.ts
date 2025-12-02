/**
 * Auth Service
 * 
 * Haldab sessiooni ja tokenite uuendamist.
 * Kontrollib tokeni kehtivust ja uuendab seda vajadusel.
 * Pärast tokeni uuendamist laadib ka kasutaja andmed uuesti.
 */

import { UserDataService } from './userData.service'
import { resetSessionValidation } from '@/utils/ProtectedRoute'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export class AuthService {
    
    /**
     * Kontrolli kas kasutaja on autenditud ja token kehtib
     * Kui token on aegunud, proovi uuendada refresh_token'iga
     * Pärast edukat uuendamist laadib ka kasutaja andmed uuesti
     * 
     * @returns true kui kasutaja on autenditud, false kui mitte
     */
    static async validateSession(): Promise<boolean> {
        const accessToken = localStorage.getItem('access_token')
        const refreshToken = localStorage.getItem('refresh_token')

        // Kui tokeneid pole, kasutaja pole sisse logitud
        if (!accessToken) {
            this.clearSession()
            return false
        }

        try {
            // Proovi teha lihtne API päring, et kontrollida tokeni kehtivust
            const response = await fetch(`${API_BASE_URL}/api/user/profile-full`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                }
            })

            // Kui token kehtib
            if (response.ok) {
                // Kontrolli kas cache on aegunud ja vaja uuendada
                const cacheData = UserDataService.getCurrentData()
                const cacheTimestamp = localStorage.getItem('userData_timestamp')
                const CACHE_TTL = 5 * 60 * 1000 // 5 minutit
                
                const isCacheStale = !cacheData || 
                    !cacheTimestamp || 
                    (Date.now() - parseInt(cacheTimestamp, 10)) > CACHE_TTL

                if (isCacheStale) {
                    console.log('🔄 Cache aegunud, uuendan kasutaja andmeid...')
                    try {
                        await UserDataService.initialize(true)
                        console.log('✅ Kasutaja andmed uuendatud!')
                    } catch (error) {
                        console.error('⚠️ Kasutaja andmete uuendamine ebaõnnestus:', error)
                    }
                }
                
                return true
            }

            // Kui saime 401, proovi uuendada tokenit
            if (response.status === 401 && refreshToken) {
                console.log('🔄 Access token aegunud, proovin uuendada...')
                const refreshed = await this.refreshSession(refreshToken)
                return refreshed
            }

            // Muu viga - logi välja
            console.log('❌ Sessiooni valideerimine ebaõnnestus')
            this.clearSession()
            return false

        } catch (error) {
            console.error('❌ Sessiooni kontrolli viga:', error)
            return !!accessToken
        }
    }

    /**
     * Uuenda sessiooni refresh_token'iga
     * Pärast edukat tokeni uuendamist laadib ka kasutaja andmed uuesti!
     */
    static async refreshSession(refreshToken: string): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh_token: refreshToken })
            })

            if (response.ok) {
                const data = await response.json()
                
                // Salvesta uued tokenid
                localStorage.setItem('access_token', data.session.access_token)
                localStorage.setItem('refresh_token', data.session.refresh_token)
                
                console.log('✅ Sessioon uuendatud!')

                console.log('🔄 Laadin kasutaja andmeid uuesti...')
                try {
                    await UserDataService.initialize(true)
                    console.log('✅ Kasutaja andmed värskendatud!')
                } catch (userDataError) {
                    console.error('⚠️ Kasutaja andmete laadimine ebaõnnestus:', userDataError)
                }

                return true
            }

            console.log('❌ Refresh token aegunud, vajalik uus sisselogimine')
            this.clearSession()
            return false

        } catch (error) {
            console.error('❌ Sessiooni uuendamise viga:', error)
            this.clearSession()
            return false
        }
    }

    /**
     * Puhasta sessioon (logout)
     */
    static clearSession(): void {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        UserDataService.clearCache()
        
        // Tühista sessiooni valideerimise lipp
        resetSessionValidation()
        
        // Dispatch event, et komponendid saaksid reageerida
        window.dispatchEvent(new CustomEvent('auth-session-expired'))
    }

    /**
     * Kontrolli kas kasutaja on sisse logitud (kiire kontroll, ei valideeri)
     */
    static isLoggedIn(): boolean {
        return !!localStorage.getItem('access_token')
    }

    /**
     * Hangi praegune access token
     */
    static getAccessToken(): string | null {
        return localStorage.getItem('access_token')
    }
}
