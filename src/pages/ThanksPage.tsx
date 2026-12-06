import { Link, Navigate, useParams } from 'react-router-dom'
import { GalaCountdown } from '../components/gala/GalaCountdown'
import { VoteCounter } from '../components/gala/VoteCounter'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { useGalaSync } from '../hooks/useGalaSync'
import { useRoomSync } from '../hooks/useRoomSync'
import { getSession } from '../lib/storage'

export function ThanksPage() {
    const { slug = '' } = useParams()
    const session = getSession(slug)
    const sync = useGalaSync(slug, Boolean(session))
    const { bundle } = useRoomSync(slug, Boolean(session), 1000)

    if (!session) return <Navigate to={`/sala/${slug}`} replace />
    if (bundle?.room.status === 'gala') {
        return <Navigate to={`/sala/${slug}/gala`} replace />
    }

    return (
        <AppShell>
            {sync?.phase === 'countdown' && sync.ends_at && (
                <GalaCountdown endsAt={sync.ends_at} />
            )}
            <div className="text-center">
                <p className="text-sm uppercase tracking-[0.25em] text-gold/80">Gràcies!</p>
                <h1 className="mt-3 font-display text-4xl text-cream">Vots desats</h1>
                <p className="mx-auto mt-3 max-w-sm text-cream/80">
                    Les teves valoracions ja estan a bon recer. Esperem que tothom acabi…
                </p>
            </div>

            <div className="mt-6">
                <VoteCounter
                    completed={sync?.completed ?? 0}
                    total={sync?.total ?? 0}
                />
            </div>

            <div className="postcard-frame mt-6 overflow-hidden rounded-[1.5rem]">
                <img
                    src="/images/christmas-village-hero.jpg"
                    alt=""
                    className="h-40 w-full object-cover"
                />
            </div>
            <div className="mt-6 grid gap-3">
                <Link to={`/sala/${slug}/lobby`}>
                    <Button className="w-full" variant="secondary">
                        Anar a la sala d&apos;espera
                    </Button>
                </Link>
            </div>
        </AppShell>
    )
}
