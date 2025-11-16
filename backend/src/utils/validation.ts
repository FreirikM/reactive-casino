/**
 * Valideerimise Funktsioonid
 * 
 * Sisaldab kõiki kasutaja sisendi valideerimise funktsioone.
 * Tagastab alati { valid: boolean, message?: string } objekti.
 */

import validator from 'validator'

/**
 * Valideeri salasõna tugevust
 * Nõuded: min 6 tähemärki, vähemalt üks täht, vähemalt üks number/erimärk
 */
export const validatePassword = (password: string): { valid: boolean; message?: string } => {
    if (!password || password.length < 6) {
        return {
            valid: false,
            message: 'Salasõna peab olema vähemalt 6 tähemärki pikk'
        }
    }

    if (password.length > 128) {
        return {
            valid: false,
            message: 'Salasõna on liiga pikk (max 128 tähemärki)'
        }
    }

    // Kontrolli, et sisaldab vähemalt ühte tähte
    if (!/[a-zA-Z]/.test(password)) {
        return {
            valid: false,
            message: 'Salasõna peab sisaldama vähemalt ühte tähte'
        }
    }

    // Kontrolli, et sisaldab vähemalt ühte numbrit või erimärki
    if (!/[\d!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return {
            valid: false,
            message: 'Salasõna peab sisaldama vähemalt ühte numbrit või erimärki'
        }
    }

    return { valid: true }
}

/**
 * Valideeri e-maili formaati
 */
export const validateEmail = (email: string): { valid: boolean; message?: string } => {
    if (!email) {
        return {
            valid: false,
            message: 'E-mail on nõutud'
        }
    }

    // Kasuta validator teeki põhjaliku valideerimise jaoks
    if (!validator.isEmail(email)) {
        return {
            valid: false,
            message: 'Ebakorrektne e-maili formaat'
        }
    }

    // Kontrolli e-maili pikkust
    if (email.length > 255) {
        return {
            valid: false,
            message: 'E-mail on liiga pikk'
        }
    }

    return { valid: true }
}

/**
 * Valideeri kasutajanime
 * Nõuded: 3-20 tähemärki, algab tähega, lubatud _- erimärgid, ei tohi olla reserveeritud
 */
export const validateUsername = (username: string): { valid: boolean; message?: string } => {
    if (!username) {
        return {
            valid: false,
            message: 'Kasutajanimi on nõutud'
        }
    }

    if (username.length < 3) {
        return {
            valid: false,
            message: 'Kasutajanimi peab olema vähemalt 3 tähemärki pikk'
        }
    }

    if (username.length > 20) {
        return {
            valid: false,
            message: 'Kasutajanimi on liiga pikk (max 20 tähemärki)'
        }
    }

    // Lubatud ainult tähed, numbrid, alakriips ja sidekriips
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(username)) {
        return {
            valid: false,
            message: 'Kasutajanimi võib sisaldada ainult tähti, numbreid, _ ja -'
        }
    }

    // Keela järjestikused erimärgid (__ või --)
    if (/[_-]{2,}/.test(username)) {
        return {
            valid: false,
            message: 'Kasutajanimi ei tohi sisaldada järjestikuseid erimärke'
        }
    }

    // Kontrolli reserveeritud kasutajanimesid
    const reservedUsernames = [
        'admin', 'administrator', 'root', 'system', 'moderator', 
        'support', 'help', 'api', 'null', 'undefined'
    ]
    
    if (reservedUsernames.includes(username.toLowerCase())) {
        return {
            valid: false,
            message: 'See kasutajanimi on reserveeritud'
        }
    }

    return { valid: true }
}

/**
 * Valideeri nime (eesnimi, perekonnanimi)
 * Nõuded: 2-50 tähemärki, lubatud tähed, tühikud, sidekriipsud ja rõhumärgid
 */
export const validateName = (name: string, fieldName: string): { valid: boolean; message?: string } => {
    if (!name || !name.trim()) {
        return {
            valid: false,
            message: `${fieldName} on nõutud`
        }
    }

    if (name.length < 2) {
        return {
            valid: false,
            message: `${fieldName} peab olema vähemalt 2 tähemärki pikk`
        }
    }

    if (name.length > 50) {
        return {
            valid: false,
            message: `${fieldName} on liiga pikk (max 50 tähemärki)`
        }
    }

    // Lubatud tähed (ka rõhumärkidega), tühikud ja sidekriipsud
    if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(name)) {
        return {
            valid: false,
            message: `${fieldName} võib sisaldada ainult tähti, tühikuid ja sidekriipse`
        }
    }

    return { valid: true }
}

/**
 * Valideeri telefoninumbrit (valikuline väli)
 * Kontrollib rahvusvahelist või Eesti formaati
 */
export const validatePhoneNumber = (phoneNumber: string): { valid: boolean; message?: string } => {
    if (!phoneNumber || phoneNumber.trim() === '') {
        return { valid: true } // Telefoninumber on valikuline
    }

    // Eemalda tühikud ja tavalised eraldajad (-, (), tühik)
    const cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '')

    // Kontrolli, kas on kehtiv rahvusvaheline või Eesti number
    if (!validator.isMobilePhone(cleaned, 'any', { strictMode: false })) {
        return {
            valid: false,
            message: 'Ebakorrektne telefoninumbri formaat'
        }
    }

    if (cleaned.length > 20) {
        return {
            valid: false,
            message: 'Telefoninumber on liiga pikk'
        }
    }

    return { valid: true }
}

/**
 * Puhasta sõne XSS-i eest
 * Escape'ib ohtlikud märgid HTML kontekstis
 */
export const sanitizeString = (input: string): string => {
    if (!input) return ''
    
    // Eemalda alg- ja lõputühikud
    let sanitized = input.trim()
    
    // Kasuta validator teeki ohtlike märkide escape'imiseks
    sanitized = validator.escape(sanitized)
    
    return sanitized
}

/**
 * Normaliseeri e-mail ühtluseks
 * Teisendab väiketähtedeks ja eemaldab tühikud
 */
export const normalizeEmail = (email: string): string => {
    return email.toLowerCase().trim()
}

/**
 * Kontrolli SQL-süsti mustreid
 * Lisaturvakiht, kuigi Supabase juba kaitseb
 */
export const hasSQLInjectionPattern = (input: string): boolean => {
    const sqlPatterns = [
        /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
        /(--|#|\/\*|\*\/)/g,
        /(\bUNION\b.*\bSELECT\b)/gi
    ]

    return sqlPatterns.some(pattern => pattern.test(input))
}
