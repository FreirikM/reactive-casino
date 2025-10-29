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

import {TalcoinStats, ClickResponse, InitializeResponse} from '../types/talcoin.types'

/**
 * API baasiURL - kõik TalCoin endpointid algavad sellega
 * Näiteks: http://localhost:4000/api/talcoin/stats
 */
const API_BASE_URL = 'http://localhost:4000/api/talcoin'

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
     * See meetod kontrollib, kas kasutajal on juba TalCoin andmed olemas.
     * Kui ei ole, siis loob need. Peaks kutsuma kohe pärast sisselogimist.
     *
     * Mida see teeb backend'is?
     * 1. Kontrollib, kas user_data tabelis on kasutaja rida
     * 2. Kui ei ole, loob uue rea (talcoin: 0)
     * 3. Kontrollib, kas user_talcoin_data tabelis on kasutaja rida
     * 4. Kui ei ole, loob uue rea (level: 1, clicks: 0)
     *
     * @returns Promise<InitializeResponse> - Objekt koos initialized: true/false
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

        // Tagasta serveri vastus (initialized: boolean)
        return await response.json()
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
     * Tööttle mündi klikk
     *
     * See on kõige sagedamini kutsutav meetod!
     * Iga kord kui kasutaja klikib münti, kutsutakse seda.
     *
     * Mida see teeb?
     * 1. Saadab POST päringu serverisse
     * 2. Server:
     *    - Suurendab overall_clicks +1
     *    - Kontrollib, kas kasutaja jõudis uuele tasemele
     *    - Suurendab talcoin kogust +1
     *    - Tagastab uue statistika
     * 3. Uuendab cache'd serveri vastusega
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
         * OLULINE: Uuenda cache'd KOHE pärast serveri vastust!
         *
         * Nii on UI alati sünkroonis serveriga.
         * Kui kasutaja läheb teisele lehele ja tuleb tagasi,
         * näeme juba õigeid numbreid ilma uut päringut tegemata.
         */
        updateCache(data.talCoinAmount)      // Uuenda TalCoin kogust
        updateStatsCache(data)                // Uuenda kogu statistikat

        // Tagasta serveri vastus (sisaldab ka leveledUp: boolean)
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
 * 4. Cache'ist lugemine (PageHeader.tsx):
 *    const amount = getCachedTalCoin()
 *    const stats = getCachedStats()
 */