/**
 * TalCoin API Teenus
 *
 * See fail sisaldab kõiki funktsioone, mis suhtlevad TalCoin API-ga.
 * Siin toimub:
 * - API päringute tegemine (fetch)
 * - Andmete cache'imine (localStorage'sse salvestamine)
 * - Cache'ist lugemine (kiire juurdepääs andmetele)
 *
 * Miks me kasutame cache'i?
 * - Kiirem kasutajakogemus (ei pea iga kord serverist päringut tegema)
 * - Vähendab serveri koormust
 * - UI värskendub koheselt, isegi kui server on aeglane
 */

import {TalcoinStats, ClickResponse, InitializeResponse, SlotsGameResponse} from '../types/talcoin.types'

/**
 * API baasiURL - kõik TalCoin endpointid algavad sellega
 *
 * Kasutab environment variable'it:
 * - Development (localhost): http://localhost:4000
 * - Production (Vercel): https://reactive-casino-backend.onrender.com
 */
const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/talcoin`
const SLOTS_API_URL = `${import.meta.env.VITE_API_URL}/api/slots`

/**
 * localStorage võtmed
 *
 * localStorage on brauseri sisseehitatud salvestuskoht, mis säilitab andmed
 * isegi kui kasutaja lehte värskendab või brauseri sulgeb.
 */
const TALCOIN_CACHE_KEY = 'talcoin_amount'  // Hoiab TalCoin kogust
const STATS_CACHE_KEY = 'talcoin_stats'     // Hoiab kogu statistika objekti

/**
 * Loo autentimise päised koos tokeniga
 *
 * Iga API päring vajab Authorization headerit, mis sisaldab kasutaja tokenit.
 * Token tõestab, et kasutaja on sisse logitud.
 *
 * @returns HeadersInit objekt koos Authorization ja Content-Type päistega
 */
const getAuthHeaders = (): HeadersInit => {
    // Võta token localStorage'ist (salvestati sisselogimisel)
    const token = localStorage.getItem('access_token')

    return {
        'Authorization': `Bearer ${token}`,  // Bearer token autentimine
        'Content-Type': 'application/json',  // Ütleb serverile, et saadame JSON'i
    }
}

/**
 * Uuenda cache'is TalCoin kogust
 *
 * Salvestab TalCoin koguse localStorage'sse, et seda saaks kiiresti näidata
 * ilma API päringut tegemata.
 *
 * @param amount - Uus TalCoin kogus
 */
const updateCache = (amount: number) => {
    // Konverdi number stringiks, sest localStorage saab hoida ainult stringe
    localStorage.setItem(TALCOIN_CACHE_KEY, amount.toString())
}

/**
 * Eksportitud funktsioon cache'i uuendamiseks (teiste mängude jaoks)
 */
export const setCachedTalCoin = (amount: number) => {
    updateCache(amount)
}

/**
 * Uuenda cache'is kogu statistika objekt
 *
 * Salvestab kogu TalcoinStats objekti localStorage'sse JSON stringina.
 * See võimaldab meil näidata kõiki statistika andmeid kiiresti.
 *
 * @param stats - TalcoinStats objekt koos kõigi statistika andmetega
 */
const updateStatsCache = (stats: TalcoinStats) => {
    // JSON.stringify() konvertib objekti stringiks
    localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(stats))
}

/**
 * Loe cache'ist TalCoin kogus
 *
 * Kui cache'is pole andmeid, tagasta 0.
 * See funktsioon on EKSPORTITUD, seega saab seda kasutada teistes failides.
 *
 * @returns number - TalCoin kogus või 0 kui cache tühi
 */
export const getCachedTalCoin = (): number => {
    const cached = localStorage.getItem(TALCOIN_CACHE_KEY)

    // Kui cache'is on midagi, konverdi string numbriks, muidu tagasta 0
    return cached ? parseInt(cached, 10) : 0
}

/**
 * Loe cache'ist kogu statistika objekt
 *
 * Kui cache'is pole andmeid, tagasta null.
 * See funktsioon on EKSPORTITUD, seega saab seda kasutada teistes failides.
 *
 * @returns TalcoinStats | null - Statistika objekt või null kui cache tühi
 */
export const getCachedStats = (): TalcoinStats | null => {
    const cached = localStorage.getItem(STATS_CACHE_KEY)

    // JSON.parse() konvertib stringi tagasi objektiks
    return cached ? JSON.parse(cached) : null
}

/**
 * TalcoinApiService klass
 *
 * Sisaldab kõiki meetodeid, mis suhtlevad TalCoin API-ga.
 * Kasutame klassi, et grupeerida kõik seotud funktsioonid kokku.
 *
 * Static meetodid tähendavad, et me ei pea klassi instantsi looma
 */
export class TalcoinApiService {
/**
 * Initialiseeri kasutaja TalCoin andmed
 *
 * OPTIMEERITUD: Tagastab ka statistika, et vältida eraldi getStats päringut!
 *
 * Mida see teeb backend'is?
 * 1. Kontrollib, kas user_data tabelis on kasutaja rida
 * 2. Kui ei ole, loob uue rea (talcoin: 0)
 * 3. Kontrollib, kas user_talcoin_data tabelis on kasutaja rida
 * 4. Kui ei ole, loob uue rea (level: 1, clicks: 0)
 * 5. Tagastab kohe ka statistika
 *
 * @returns Promise<InitializeResponse> - Objekt koos stats ja initialized
 * @throws Error kui API päring ebaõnnestub
 */
static async initialize(): Promise<InitializeResponse> {
    // Tee POST päring initialize endpointi
    const response = await fetch(`${API_BASE_URL}/initialize`, {
        method: 'POST',
        headers: getAuthHeaders(),
    })

    // Kui serveri vastus ei ole OK (status 200-299), viska viga
    if (!response.ok) {
        const errorData = await response.json()
        console.error('Initialize error:', errorData)
        throw new Error(errorData.message || 'Failed to initialize TalCoin data')
    }

    const data = await response.json()
    
    // OPTIMEERITUD: Salvesta stats cache'sse kohe
    if (data.stats) {
        updateCache(data.stats.talCoinAmount)
        updateStatsCache(data.stats)
    }
    
    return data
}

    /**
     * Hangi kasutaja TalCoin statistika
     *
     * Teeb API päringu, et saada kasutaja kõik TalCoin andmed:
     * - coinLevel: Praegune tase
     * - clicksToNextLevel: Mitu klikki veel järgmise tasemeni
     * - totalClicks: Kokku tehtud klikke
     * - talCoinAmount: TalCoin'ide kogus
     *
     * Pärast edukat päringut salvestab andmed ka cache'sse!
     *
     * @returns Promise<TalcoinStats> - Objekt kõigi statistika andmetega
     * @throws Error kui API päring ebaõnnestub
     */
    static async getStats(): Promise<TalcoinStats> {
        // Tee GET päring stats endpointi
        const response = await fetch(`${API_BASE_URL}/stats`, {
            headers: getAuthHeaders(),
        })

        // Kontrolli, kas päring õnnestus
        if (!response.ok) {
            const errorData = await response.json()
            console.error('Get stats error:', errorData)
            throw new Error(errorData.message || 'Failed to fetch TalCoin stats')
        }

        // Loe serveri vastus
        const data = await response.json()

        // OLULINE: Salvesta andmed cache'sse!
        // Nii saame järgmine kord andmeid näidata ilma API päringuta
        updateCache(data.talCoinAmount)      // Salvesta ainult kogus
        updateStatsCache(data)                // Salvesta kogu objekt

        return data
    }

    /**
     * Tööttle mündi klikk (PARANDATUD)
     *
     * PARANDUSED:
     * 1. EI kasuta optimistlikke uuendusi (põhjustab vale arvestuse)
     * 2. Ootab serveri vastust enne UI uuendust
     * 3. Tagab täpse 1 klikk = 1 coin arvestuse
     *
     * @returns Promise<ClickResponse> - Uuendatud statistika + leveledUp boolean
     * @throws Error kui API päring ebaõnnestub
     */
    static async click(): Promise<ClickResponse> {
        // Tee POST päring click endpointi
        const response = await fetch(`${API_BASE_URL}/click`, {
            method: 'POST',
            headers: getAuthHeaders(),
        })

        // Kontrolli, kas päring õnnestus
        if (!response.ok) {
            const errorData = await response.json()
            console.error('Click error:', errorData)
            throw new Error(errorData.message || 'Failed to process click')
        }

        // Loe serveri vastus
        const data = await response.json()

        /**
         * Uuenda cache AINULT serveri kinnitatud andmetega
         * See tagab, et UI näitab alati õigeid väärtusi
         */
        updateCache(data.talCoinAmount)
        updateStatsCache(data)
        window.dispatchEvent(new Event('talcoin-update'))

        // Tagasta serveri vastus (sisaldab ka leveledUp: boolean)
        return data
    }

    /**
     * Play slots game - SECURE BACKEND IMPLEMENTATION
     * 
     * Sends bet amount to backend, which:
     * - Validates user has enough talcoins
     * - Generates random slot results (cannot be manipulated)
     * - Calculates winnings
     * - Updates user balance
     * - Returns results
     * 
     * @param betAmount - Amount to bet (must be positive)
     * @returns Promise<SlotsGameResponse> - Game results and new balance
     * @throws Error if API request fails
     */
    static async playSlots(betAmount: number): Promise<SlotsGameResponse> {
        // Validate bet amount client-side (backend will validate again)
        if (betAmount <= 0) {
            throw new Error('Bet amount must be positive')
        }

        // Send POST request to NEW slots endpoint
        const response = await fetch(`${SLOTS_API_URL}/play`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ betAmount })
        })

        // Check if request succeeded
        if (!response.ok) {
            const errorData = await response.json()
            console.error('Slots game error:', errorData)
            throw new Error(errorData.message || 'Failed to play slots game')
        }

        // Parse response
        const data = await response.json()

        /**
         * Update cache with new balance from backend
         * This ensures UI shows the correct balance immediately
         */
        if (data.newBalance !== undefined) {
            updateCache(data.newBalance)
            // Dispatch event so other components can update
            window.dispatchEvent(new Event('talcoin-update'))
        }

        return data
    }
}

/**
 * KASUTAMISE NÄITED:
 *
 * 1. Initialiseerimine (LoginModal.tsx):
 *    await TalcoinApiService.initialize()
 *
 * 2. Statistika laadimine (TalCoin.tsx):
 *    const stats = await TalcoinApiService.getStats()
 *
 * 3. Klikk (ClickableCoin.tsx):
 *    const response = await TalcoinApiService.click()
 *    if (response.leveledUp) {
 *      // Näita tase üles sõnumit!
 *    }
 *
 * 4. Slots mäng (SlotMachine.tsx):
 *    const result = await TalcoinApiService.playSlots(100)
 *    // result sisaldab: reels, winnings, newBalance, message, winType
 *
 * 5. Cache'ist lugemine (PageHeader.tsx):
 *    const amount = getCachedTalCoin()
 *    const stats = getCachedStats()
 */