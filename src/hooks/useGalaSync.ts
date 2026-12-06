import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRoomBundle, syncGalaReady } from '../lib/api'
import { getSession } from '../lib/storage'
import type { GalaSyncState } from '../lib/types'

/** Polls vote completion + auto countdown → gala for every participant. */
export function useGalaSync(slug: string, enabled = true) {
    const navigate = useNavigate()
    const [sync, setSync] = useState<GalaSyncState | null>(null)

    useEffect(() => {
        if (!enabled || !slug) return
        let cancelled = false

        async function goGala() {
            if (cancelled) return
            navigate(`/sala/${slug}/gala`, { replace: true })
        }

        async function tick() {
            const session = getSession(slug)
            if (!session?.session_token) return
            try {
                const data = await syncGalaReady(session.session_token)
                if (cancelled) return
                setSync(data)
                if (data.phase === 'gala' || data.room?.status === 'gala') {
                    await goGala()
                    return
                }
            } catch {
                // Fallback: room bundle still tells us when gala started
                try {
                    const bundle = await getRoomBundle(slug, session.session_token)
                    if (cancelled) return
                    if (bundle.room.status === 'gala') {
                        setSync({
                            phase: 'gala',
                            completed: bundle.participants.filter((p) => p.voting_completed)
                                .length,
                            total: bundle.participants.length,
                            room: bundle.room,
                        })
                        await goGala()
                    }
                } catch {
                    // ignore transient errors while waiting
                }
            }
        }

        void tick()
        const id = window.setInterval(() => {
            void tick()
        }, 800)

        return () => {
            cancelled = true
            window.clearInterval(id)
        }
    }, [slug, enabled, navigate])

    return sync
}
