import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Copy, Users } from 'lucide-react'
import { GalaCountdown } from '../components/gala/GalaCountdown'
import { VoteCounter } from '../components/gala/VoteCounter'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { useGalaSync } from '../hooks/useGalaSync'
import { useRoomSync } from '../hooks/useRoomSync'
import { adminAdvanceCategory, adminStartCompetition, friendlyError } from '../lib/api'
import { getAdminToken, getSession } from '../lib/storage'

export function LobbyPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle, loading, error, refresh } = useRoomSync(slug, Boolean(session))
    const sync = useGalaSync(
        slug,
        Boolean(session) &&
            (bundle?.room.status === 'voting' || bundle?.room.status === 'lobby'),
    )
    const [busy, setBusy] = useState(false)
    const [message, setMessage] = useState<string | null>(null)

    const inviteUrl = useMemo(() => `${window.location.origin}/sala/${slug}`, [slug])

    if (!session) return <Navigate to={`/sala/${slug}`} replace />

    if (bundle?.room.status === 'voting' && !session.is_admin) {
        const me = bundle.participants.find((p) => p.id === session.participant_id)
        if (!me?.voting_completed) {
            return <Navigate to={`/sala/${slug}/votar`} replace />
        }
    }
    if (bundle?.room.status === 'gala') return <Navigate to={`/sala/${slug}/gala`} replace />
    if (bundle?.room.status === 'finished') {
        return <Navigate to={`/sala/${slug}/resultados`} replace />
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(inviteUrl)
            setMessage('Enllaç copiat. Comparteix-lo amb la família!')
        } catch {
            setMessage(inviteUrl)
        }
    }

    async function start() {
        if (!adminToken) return
        setBusy(true)
        try {
            await adminStartCompetition(adminToken)
            await refresh()
            navigate(`/sala/${slug}/votar`)
        } catch (err) {
            setMessage(friendlyError(err))
        } finally {
            setBusy(false)
        }
    }

    const completed =
        sync?.completed ??
        bundle?.participants.filter((p) => p.voting_completed).length ??
        0
    const total = sync?.total ?? bundle?.participants.length ?? 0

    return (
        <AppShell>
            {sync?.phase === 'countdown' && sync.ends_at && (
                <GalaCountdown endsAt={sync.ends_at} />
            )}
            <div className="text-center">
                <p className="text-sm uppercase tracking-[0.25em] text-gold/80">Sala d&apos;espera</p>
                <h1 className="mt-2 font-display text-3xl text-cream">{bundle?.room.name ?? '…'}</h1>
                <p className="mt-2 text-cream/75">
                    Hola, <span className="text-gold">{session.name}</span>. L&apos;amfitrió iniciarà la
                    competició.
                </p>
                {bundle && bundle.categories.length > 0 && (
                    <p className="mt-2 text-sm text-gold/85">
                        Concursos:{' '}
                        {bundle.categories
                            .slice()
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((c) => c.name)
                            .join(' · ')}
                        {' · '}
                        {bundle.categories.length} podium
                        {bundle.categories.length === 1 ? '' : 's'}
                    </p>
                )}
            </div>

            <div className="postcard-frame mt-5 overflow-hidden rounded-[1.5rem]">
                <img
                    src="/images/christmas-village-hero.jpg"
                    alt=""
                    className="h-40 w-full object-cover"
                />
            </div>

            {bundle?.room.status === 'voting' && (
                <div className="mt-5">
                    <VoteCounter completed={completed} total={total} />
                </div>
            )}

            <motion.div
                className="mt-5 rounded-3xl border border-gold/20 bg-fir/45 p-4"
                animate={{ opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.8, repeat: Infinity }}
            >
                <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-display text-xl text-cream">
                        <Users className="h-5 w-5 text-gold" /> Participants
                    </h2>
                    <span className="rounded-full bg-gold/15 px-3 py-1 text-sm text-gold">
                        {bundle?.participants.length ?? 0}
                    </span>
                </div>
                <ul className="mt-3 max-h-56 space-y-2 overflow-auto">
                    {(bundle?.participants ?? []).map((p) => (
                        <li
                            key={p.id}
                            className="flex items-center justify-between gap-3 rounded-2xl bg-pine/50 px-3 py-2"
                        >
                            <span className="min-w-0 truncate">
                                {p.name}
                                {p.is_admin ? ' · amfitrió' : ''}
                            </span>
                            <span className="flex shrink-0 items-center gap-2 text-xs text-cream/70">
                                {p.voting_completed && (
                                    <CheckCircle2 className="h-4 w-4 text-gold" />
                                )}
                                {p.is_connected ? 'en línia' : 'absent'}
                            </span>
                        </li>
                    ))}
                </ul>
            </motion.div>

            {adminToken && (
                <div className="mt-5 space-y-3 rounded-3xl border border-gold/30 bg-pine/60 p-4">
                    <p className="text-sm text-cream/80">Panel ràpid d&apos;amfitrió</p>
                    <Button variant="secondary" className="w-full" onClick={() => void copyLink()}>
                        <Copy className="h-4 w-4" /> Copiar enllaç d&apos;invitació
                    </Button>
                    {bundle?.room.status === 'lobby' && (
                        <Button className="w-full" disabled={busy} onClick={() => void start()}>
                            {busy ? 'Iniciant…' : 'Començar competició'}
                        </Button>
                    )}
                    {bundle?.room.status === 'voting' &&
                        (bundle.room.current_category_order || 0) <
                            Math.max(...bundle.categories.map((c) => c.sort_order), 0) && (
                            <Button
                                className="w-full"
                                disabled={busy}
                                onClick={() => {
                                    setBusy(true)
                                    void adminAdvanceCategory(adminToken)
                                        .then(() => refresh())
                                        .then(() => setMessage('Categoria oberta'))
                                        .catch((err) => setMessage(friendlyError(err)))
                                        .finally(() => setBusy(false))
                                }}
                            >
                                Obrir categoria següent
                            </Button>
                        )}
                    <Link to={`/sala/${slug}/admin`} className="block text-center text-sm text-gold">
                        Obrir panel complet
                    </Link>
                </div>
            )}

            {bundle?.room.status === 'voting' && (
                <div className="mt-4">
                    <Button className="w-full" onClick={() => navigate(`/sala/${slug}/votar`)}>
                        Anar a votar
                    </Button>
                </div>
            )}

            {(message || error || loading) && (
                <p className="mt-4 text-center text-sm text-cream/75">
                    {message || (loading ? 'Sincronitzant…' : error)}
                </p>
            )}
        </AppShell>
    )
}
