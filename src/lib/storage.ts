import type { LocalSession } from './types'

const sessionKey = (slug: string) => `nfa:session:${slug}`
const adminKey = (slug: string) => `nfa:admin:${slug}`

export function getSession(slug: string): LocalSession | null {
    try {
        const raw = localStorage.getItem(sessionKey(slug))
        if (!raw) return null
        return JSON.parse(raw) as LocalSession
    } catch {
        return null
    }
}

export function saveSession(slug: string, session: LocalSession) {
    localStorage.setItem(sessionKey(slug), JSON.stringify(session))
}

export function clearSession(slug: string) {
    localStorage.removeItem(sessionKey(slug))
}

export function getAdminToken(slug: string): string | null {
    return localStorage.getItem(adminKey(slug))
}

export function saveAdminToken(slug: string, token: string) {
    localStorage.setItem(adminKey(slug), token)
}

export function clearAdminToken(slug: string) {
    localStorage.removeItem(adminKey(slug))
}
