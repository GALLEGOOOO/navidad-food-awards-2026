import { Link, Navigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { getSession } from '../lib/storage'

export function ThanksPage() {
    const { slug = '' } = useParams()
    const session = getSession(slug)
    if (!session) return <Navigate to={`/sala/${slug}`} replace />

    return (
        <AppShell>
            <div className="text-center">
                <p className="text-sm uppercase tracking-[0.25em] text-gold/80">Gràcies!</p>
                <h1 className="mt-3 font-display text-4xl text-cream">Vots desats</h1>
                <p className="mx-auto mt-3 max-w-sm text-cream/80">
                    Les teves valoracions ja estan a bon recer. Aviat arribarà la gala de revelació.
                </p>
            </div>
            <div className="postcard-frame mt-6 overflow-hidden rounded-[1.5rem]">
                <img
                    src="/images/christmas-village-hero.jpg"
                    alt=""
                    className="h-44 w-full object-cover"
                />
            </div>
            <div className="mt-6 grid gap-3">
                <Link to={`/sala/${slug}/lobby`}>
                    <Button className="w-full" variant="secondary">
                        Tornar a la sala d&apos;espera
                    </Button>
                </Link>
                {session.is_admin && (
                    <Link to={`/sala/${slug}/admin`}>
                        <Button className="w-full">Panel d&apos;amfitrió</Button>
                    </Link>
                )}
            </div>
        </AppShell>
    )
}
