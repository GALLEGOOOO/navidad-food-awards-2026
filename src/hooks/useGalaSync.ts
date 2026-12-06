import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { syncGalaReady } from '../lib/api'
import { getSession } from '../lib/storage'
import type { GalaSyncState } from '../lib/types'

/** Polls vote completion + auto countdown → gala for every participant. */
export function useGalaSync(slug: string, enabled = true) {
    const navigate = useNavigate()
    const [sync, setSync] = useState<GalaSyncState | null>(null)

    useEffect(() => {
        if (!enabled || !slug) return
        let cancelled = false

        async function tick() {
            const session = getSession(slug)
            if (!session?.session_token) return
            try {
                const data = await syncGalaReady(session.session_token)
                if (cancelled) return
                setSync(data)
                if (data.phase === 'gala') {
                    navigate(`/sala/${slug}/gala`, { replace: true })
                }
            } catch {
                // ignore transient errors while waiting
            }
        }

        void tick()
        const id = window.setInterval(() => {
            void tick()
        }, 1000)

        return () => {
            cancelled = true
            window.clearInterval(id)
        }
    }, [slug, enabled, navigate])

    return sync
}
