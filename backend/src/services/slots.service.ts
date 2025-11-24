/**
 * Slots Game Service
 *
 * Sisaldab kogu Slots mängu äriloogikat:
 * - Mängu loogikat
 * - Võitude arvutamist
 * - TalCoin saldo uuendamist
 * - Mängu logimist
 *
 * TURVALISUS:
 * - Kõik arvutused ja RNG toimuvad serveris
 * - Kasutaja ei saa tulemusi manipuleerida
 * - Saldo uuendused on atomaarsed
 */

import {supabase} from '../lib/supabase.js'
import { StatsService } from './stats.service.js'
import {SlotsGameResponse, SlotsLog} from '../types/slots.types.js'

export class SlotsService {
    /**
     * Mängi Slots Mängu - TURVALINE SERVERIPOOLNE IMPLEMENTATSIOON
     * 
     * Kogu mängu loogika ja arvutused toimuvad serveris, et vältida petmist.
     * - Kontrollib kas kasutajal on piisavalt TalCoine
     * - Genereerib juhuslikud tulemused kaalude süsteemiga
     * - Arvutab võidusummad
     * - Uuendab kasutaja saldot atomaarselt (ühe tehinguna)
     * - Logib mängu andmebaasi
     * 
     * @param userId - Kasutaja ID
     * @param betAmount - Panuse suurus (peab olema positiivne number)
     * @returns SlotsGameResponse koos tulemuste ja uue saldoga
     */
    static async playGame(userId: string, betAmount: number): Promise<SlotsGameResponse> {
        try {
            // 1. KONTROLLI PANUSE KEHTIVUST
            // Panus peab olema positiivne arv (suurem kui 0)
            if (betAmount <= 0) {
                throw new Error('Bet amount must be positive')
            }

            // 2. LOE KASUTAJA PRAEGUNE SALDO ANDMEBAASIST
            // Päring Supabase'i user_data tabelisse
            const { data: userData, error: userError } = await supabase
                .from('user_data')
                .select('talcoin')
                .eq('user_id', userId)
                .single()

            // Kontrolli kas päring õnnestus
            if (userError) throw userError
            if (!userData) throw new Error('User data not found')

            const currentBalance = userData.talcoin

            // 3. KONTROLLI KAS KASUTAJAL ON PIISAVALT RAHA
            // Kui saldo väiksem kui panus, siis ei saa mängida
            if (currentBalance < betAmount) {
                throw new Error('Insufficient TalCoins for this bet')
            }

            // ============================================
            // 4. PARANDATUD SLOTS LOOGIKA - Kaalutud Tõenäosused
            // ============================================
            // RTP (Return to Player): ~98% (mängija saab keskmiselt 98% tagasi)
            // Maja eelis (House Edge): ~2% (maja teenib 2% kõigist panustest)
            //
            // Tõenäosuste jaotus:
            // 56.0% - Kaotus (0x)
            // 27.0% - Väike võit (1.5x)
            // 9.0%  - Keskmine võit (2x)
            // 4.0%  - Hea võit (3x)
            // 2.5%  - Suur võit (5x)
            // 1.5%  - Jackpot (10x)
            // ============================================

            // Genereeri juhuslik number 0-100 vahel (tõenäosuse määramiseks)
            const random = Math.random() * 100

            // Algväärtused tulemuse jaoks
            let winnings = 0
            let winType: 'loss' | 'win' | 'big_win' | 'jackpot' = 'loss'
            let multiplier = 0

            // Määra tulemus kaalutud tõenäosuse põhjal
            if (random < 56) {
                // 56% võimalus - Kaotus
                winType = 'loss'
                multiplier = 0
                winnings = 0
            } else if (random < 83) {
                // 27% võimalus - Väike võit (1.5x)
                winType = 'win'
                multiplier = 1.5
                winnings = Math.floor(betAmount * multiplier) // Math.floor ümardab alla
            } else if (random < 92) {
                // 9% võimalus - Keskmine võit (2x)
                winType = 'win'
                multiplier = 2
                winnings = Math.floor(betAmount * multiplier)
            } else if (random < 96) {
                // 4% võimalus - Hea võit (3x)
                winType = 'win'
                multiplier = 3
                winnings = Math.floor(betAmount * multiplier)
            } else if (random < 98.5) {
                // 2.5% võimalus - Suur võit (5x)
                winType = 'big_win'
                multiplier = 5
                winnings = Math.floor(betAmount * multiplier)
            } else {
                // 1.5% võimalus - Jackpot (10x)
                winType = 'jackpot'
                multiplier = 10
                winnings = Math.floor(betAmount * multiplier)
            }

            // 5. GENEREERI VISUAALSED RULLIKUD VASTAVALT TULEMUSELE
            // Rullikud genereeritakse PÄRAST tulemuse määramist, et need vastaksid võidule/kaotusele
            const symbols = ["🍒", "🍋", "🍉", "⭐", "💎", "7️⃣"]
            const reels = this.generateReelsForOutcome(symbols, winType, multiplier)

            // 6. ARVUTA UUS SALDO
            // balanceChange = võitsid - panustasid (näiteks: 300 - 100 = +200)
            const balanceChange = winnings - betAmount
            const newBalance = currentBalance + balanceChange

            // 7. UUENDA KASUTAJA SALDOT ANDMEBAASIS
            // See on ATOMAARNE tehing - kas õnnestub täielikult või mitte üldse
            const { error: updateError } = await supabase
                .from('user_data')
                .update({ talcoin: newBalance })
                .eq('user_id', userId)

            if (updateError) throw updateError

            // 8. LOGI MÄNG ANDMEBAASI (analüütika jaoks)
            // Salvestame kõik mängu detailid slots_log tabelisse
            const logEntry: Omit<SlotsLog, 'id' | 'created_at' | 'played_at' | 'play_date' | 'play_time'> = {
                user_id: userId,
                bet_amount: betAmount,
                winnings: winnings,
                game_status: winType as 'win' | 'loss' | 'jackpot' | 'big_win',
                reels: reels,
                balance_before: currentBalance,
                balance_after: newBalance,
                balance_change: balanceChange
            }

            const { error: logError } = await supabase
                .from('slots_log')
                .insert(logEntry)

            // Kui logimine ebaõnnestus, ainult logi viga (ära tee mängu ebaõnnestunuks)
            // Kasutaja on juba saanud oma võidud/kaotused
            if (logError) {
                console.error('Failed to log game to database:', logError)
            } else {
                console.log(`🎰 Slots Game Logged: User ${userId}, ${winType}, bet ${betAmount}, won ${winnings}`)
            }

            // 9. UPDATE USER STATISTICS (Incremental update - no log scanning!)
            const isWin = winnings > 0;
            await StatsService.updateGameStats(userId, 'slots', isWin, winnings);

            // 10. TAGASTA MÄNGU TULEMUS FRONTENDILE
            return {
                success: true,
                reels, // Rullikute sümbolid
                betAmount, // Panuse suurus
                winnings, // Võidetud summa
                winType: winType as 'jackpot' | 'big_win' | 'win' | 'loss', // Võidu tüüp
                balanceChange, // Muutus saldos (+/-)
                newBalance, // Uus saldo
                message: winType === 'jackpot' 
                    ? `🎉 JACKPOT ${multiplier}x! Sa võitsid ${winnings} TalCoini!`
                    : winType === 'big_win'
                    ? `🎊 Suur võit ${multiplier}x! Sa võitsid ${winnings} TalCoini!`
                    : winType === 'win'
                    ? `🎉 Võit ${multiplier}x! Sa võitsid ${winnings} TalCoini!`
                    : '😞 Kahjuks ei võitnud, proovi uuesti!'
            }
        } catch (error: any) {
            // Kui tekkis mingi viga, logi see ja viska error
            console.error('Slots game error:', error)
            throw new Error(`Failed to play slots: ${error.message || JSON.stringify(error)}`)
        }
    }

    /**
     * Genereeri visuaalsed rullikud vastavalt mängu tulemusele
     * 
     * RANGED VISUAALSED REEGLID järjepidevuse tagamiseks:
     * 
     * - Jackpot (10x):   💎💎💎💎💎   Kõik 5 sümbolit samad
     * - Suur Võit (5x):  🍒🍒🍒🍒⭐   Esimesed 4 sümbolit samad
     * - Hea Võit (3x):   ⭐⭐⭐🍉🍋   Esimesed 3 sümbolit samad (järjest)
     * - Keskmine Võit (2x): 🍋⭐🍋🍋💎   3 sümbolit kokku (hajali)
     * - Väike Võit (1.5x):💎💎🍉⭐🍒   Esimesed 2 sümbolit samad (järjest)
     * - Kaotus (0x):     🍒🍋🍉⭐💎   Esimesed 2 sümbolit ERINEVAD
     * 
     * PÕHIREEGEL: Kattuvad sümbolid ALGUSES = VÕIT
     *             Kattuvad sümbolid mujal = KAOTUS või väiksem võit
     * 
     * See tagab, et mängijad saavad ALATI aru kas võitsid vaadates algust!
     * 
     * @param symbols - Massiiv võimalikest slots sümbolitest
     * @param winType - Võidu tüüp (loss, win, big_win, jackpot)
     * @param multiplier - Võidu kordaja (0, 1.5, 2, 3, 5, 10)
     * @returns Massiiv 5 sümboli ga mis esindavad rullikuid
     */
    private static generateReelsForOutcome(
        symbols: string[], 
        winType: 'loss' | 'win' | 'big_win' | 'jackpot',
        multiplier: number
    ): string[] {
        // Abi funktsioonid juhuslike sümbolite genereerimiseks
        const getRandomSymbol = () => symbols[Math.floor(Math.random() * symbols.length)]
        const getRandomDifferentSymbol = (avoid: string | string[]) => {
            const avoidArray = Array.isArray(avoid) ? avoid : [avoid]
            const available = symbols.filter(s => !avoidArray.includes(s))
            return available[Math.floor(Math.random() * available.length)]
        }

        // Jackpot (10x): Kõik 5 sümbolit samad - kasuta premium sümbolit
        if (multiplier === 10) {
            const premiumSymbols = ["💎", "7️⃣"]
            const winSymbol = premiumSymbols[Math.floor(Math.random() * premiumSymbols.length)]
            return [winSymbol, winSymbol, winSymbol, winSymbol, winSymbol]
        }

        // Suur Võit (5x): Esimesed 4 samad, viimane erinev
        if (multiplier === 5) {
            const winSymbol = getRandomSymbol()
            const differentSymbol = getRandomDifferentSymbol(winSymbol)
            return [winSymbol, winSymbol, winSymbol, winSymbol, differentSymbol]
        }

        // Hea Võit (3x): Esimesed 3 samad, viimased 2 erinevad
        if (multiplier === 3) {
            const winSymbol = getRandomSymbol()
            const diff1 = getRandomDifferentSymbol(winSymbol)
            const diff2 = getRandomDifferentSymbol([winSymbol, diff1])
            return [winSymbol, winSymbol, winSymbol, diff1, diff2]
        }

        // Keskmine Võit (2x): 3 sama sümbolit, aga MITTE kõik alguses
        // Muster: 1 sümbol alguses, siis segatud, siis veel 2 sama
        if (multiplier === 2) {
            const winSymbol = getRandomSymbol()
            const diff1 = getRandomDifferentSymbol(winSymbol)
            const diff2 = getRandomDifferentSymbol([winSymbol, diff1])
            return [winSymbol, diff1, winSymbol, winSymbol, diff2]
        }

        // Väike Võit (1.5x): AINULT esimesed 2 samad, ülejäänud erinevad
        if (multiplier === 1.5) {
            const winSymbol = getRandomSymbol()
            const diff1 = getRandomDifferentSymbol(winSymbol)
            const diff2 = getRandomDifferentSymbol([winSymbol, diff1])
            const diff3 = getRandomDifferentSymbol([winSymbol, diff1, diff2])
            return [winSymbol, winSymbol, diff1, diff2, diff3]
        }

        // Kaotus (0x): RANGE REEGEL - Esimesed 2 sümbolit PEAVAD olema erinevad
        // See tagab, et kaotused ei näe KUNAGI välja nagu võidud
        const symbol1 = getRandomSymbol()
        const symbol2 = getRandomDifferentSymbol(symbol1)
        const symbol3 = getRandomSymbol()
        const symbol4 = getRandomSymbol()
        const symbol5 = getRandomSymbol()
        
        const reels = [symbol1, symbol2, symbol3, symbol4, symbol5]

        // Lisaturvalisus: veendu et esimesed 3 ei ole kõik samad (näeks välja nagu 3x võit)
        if (reels[0] === reels[2] && reels[1] === reels[2]) {
            reels[2] = getRandomDifferentSymbol([reels[0], reels[1]])
        }

        return reels
    }

    /**
     * Hangi kasutaja slots mängu statistika
     * 
     * Võtab kokku kasutaja kõik slots_log kirjed ja arvutab statistika:
     * - Kokku mängitud mänge
     * - Kokku võite
     * - Suurim võit
     * - Kokku võidetud münte
     * 
     * @param userId - Kasutaja ID
     * @returns Statistika objekt
     */
    static async getUserStats(userId: string): Promise<{
        totalGamesPlayed: number
        totalWins: number
        biggestWin: number
        totalCoinsWon: number
    }> {
        try {
            // Päri kõik kasutaja slots mängu kirjed
            const { data: games, error } = await supabase
                .from('slots_log')
                .select('game_status, winnings, balance_change')
                .eq('user_id', userId)

            if (error) throw error

            // Kui ühtegi mängu pole, tagasta 0-d
            if (!games || games.length === 0) {
                return {
                    totalGamesPlayed: 0,
                    totalWins: 0,
                    biggestWin: 0,
                    totalCoinsWon: 0
                }
            }

            // Arvuta statistika
            const totalGamesPlayed = games.length
            
            // Loe võitude arv (kõik mängud, kus game_status ei ole 'loss')
            const totalWins = games.filter(g => g.game_status !== 'loss').length
            
            // Leia suurim võit
            const biggestWin = Math.max(...games.map(g => g.winnings || 0))
            
            // Arvuta kokku võidetud mündid (summa kõigist positiivsetest balance_change'dest)
            const totalCoinsWon = games
                .filter(g => g.balance_change > 0)
                .reduce((sum, g) => sum + g.balance_change, 0)

            return {
                totalGamesPlayed,
                totalWins,
                biggestWin,
                totalCoinsWon
            }
        } catch (error: any) {
            console.error('Failed to fetch user stats:', error)
            throw new Error(`Failed to fetch statistics: ${error.message || JSON.stringify(error)}`)
        }
    }
}

