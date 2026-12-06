import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Copy, Users } from 'lucide-react'
import { CategoryMedals } from '../components/christmas/CategoryMedals'
import { VillageHero } from '../components/christmas/VillageHero'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import type { ContestCategorySlug } from '../lib/api'
import { useRoomSync } from '../hooks/useRoomSync'
import { adminAdvanceCategory, adminStartCompetition, friendlyError } from '../lib/api'
import { getAdminToken, getSession } from '../lib/storage'

export function LobbyPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle, loading, error, refresh } = useRoomSync(slug, Boolean(session))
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

    const activeSlugs = (bundle?.categories ?? [])
        .map((c) => c.slug)
        .filter((s): s is ContestCategorySlug =>
            s === 'tapas' || s === 'canelones' || s === 'postres',
        )

    return (
        <AppShell>
            <div className="text-center">
                <p className="text-[11px] uppercase tracking-[0.35em] text-copper">Sala d&apos;espera</p>
                <h1 className="brand-title mt-2 text-3xl">{bundle?.room.name ?? '…'}</h1>
                <p className="mt-2 text-sm text-cream/75">
                    Hola, <span className="text-gold">{session.name}</span>. L&apos;amfitrió iniciarà la
                    competició.
                </p>
            </div>

            <div className="mt-4">
                <VillageHero compact />
            </div>

            {activeSlugs.length > 0 && (
                <div className="mt-5">
                    <CategoryMedals active={activeSlugs} />
                </div>
            )}

            <motion.div
                className="soft-panel mt-5 rounded-[1.75rem] p-4"
                animate={{ opacity: [0.88, 1, 0.88] }}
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
                            className="flex items-center justify-between rounded-2xl bg-pine/50 px-3 py-2"
                        >
                            <span>
                                {p.name}
                                {p.is_admin ? ' · amfitrió' : ''}
                            </span>
                            <span className="flex items-center gap-2 text-xs text-cream/70">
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
                <div className="soft-panel mt-5 space-y-3 rounded-[1.75rem] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-copper">Panel amfitrió</p>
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
