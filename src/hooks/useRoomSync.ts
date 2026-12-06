import { useCallback, useEffect, useState } from 'react'
import { getRoomBundle, heartbeat } from '../lib/api'
import { getSession } from '../lib/storage'
import type { RoomBundle } from '../lib/types'

export function useRoomSync(slug: string, enabled = true, pollMs = 2500) {
    const [bundle, setBundle] = useState<RoomBundle | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        if (!slug || !enabled) return
        try {
            const session = getSession(slug)
            const data = await getRoomBundle(slug, session?.session_token)
            setBundle(data)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error')
        } finally {
            setLoading(false)
        }
    }, [slug, enabled])

    useEffect(() => {
        if (!enabled) return
        void refresh()
        const poll = window.setInterval(() => {
            void refresh()
        }, pollMs)

        const beat = window.setInterval(() => {
            const session = getSession(slug)
            if (session?.session_token) {
                void heartbeat(session.session_token)
            }
        }, 15000)

        return () => {
            window.clearInterval(poll)
            window.clearInterval(beat)
        }
    }, [refresh, slug, enabled, pollMs])

    return { bundle, error, loading, refresh }
}
