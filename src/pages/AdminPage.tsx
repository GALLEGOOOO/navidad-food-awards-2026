import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Copy, Eye, EyeOff, RotateCcw } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { useRoomSync } from '../hooks/useRoomSync'
import {
    adminAdvanceCategory,
    adminFinishRoom,
    adminResetRoom,
    adminStartCompetition,
    adminStartGala,
    adminToggleReveal,
    friendlyError,
} from '../lib/api'
import { getAdminToken, getSession } from '../lib/storage'

export function AdminPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle, refresh } = useRoomSync(slug, Boolean(session && adminToken))
    const [message, setMessage] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)

    const inviteUrl = useMemo(() => `${window.location.origin}/sala/${slug}`, [slug])

    if (!session || !adminToken) {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }

    const completed = bundle?.participants.filter((p) => p.voting_completed).length ?? 0
    const total = bundle?.participants.length ?? 0
    const currentCategory = bundle?.categories.find(
        (c) => c.sort_order === bundle.room.current_category_order,
    )
    const maxCategory = Math.max(...(bundle?.categories.map((c) => c.sort_order) ?? [0]), 0)

    async function run(action: () => Promise<unknown>, okMessage?: string) {
        setBusy(true)
        setMessage(null)
        try {
            await action()
            await refresh()
            if (okMessage) setMessage(okMessage)
        } catch (err) {
            setMessage(friendlyError(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <AppShell dense>
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-gold/80">Panel amfitrió</p>
                    <h1 className="font-display text-2xl text-cream">{bundle?.room.name}</h1>
                </div>
                <Link to={`/sala/${slug}/lobby`} className="text-sm text-cream/70">
                    Sala
                </Link>
            </div>

            <section className="mt-4 rounded-3xl border border-gold/25 bg-fir/45 p-4">
                <p className="text-sm text-cream/75">Estat: {bundle?.room.status}</p>
                <p className="text-sm text-cream/75">
                    Categoria oberta: {currentCategory?.name ?? '—'} ({bundle?.room.current_category_order}/
                    {maxCategory})
                </p>
                <p className="mt-1 text-sm text-gold">
                    Vots completats: {completed}/{total}
                </p>
                <Button
                    variant="secondary"
                    className="mt-3 w-full"
                    onClick={() =>
                        void navigator.clipboard.writeText(inviteUrl).then(() =>
                            setMessage('Enllaç copiat'),
                        )
                    }
                >
                    <Copy className="h-4 w-4" /> Copiar enllaç
                </Button>
            </section>

            <section className="mt-4 space-y-2 rounded-3xl border border-gold/20 bg-pine/50 p-4">
                <h2 className="font-display text-xl">Control</h2>
                {bundle?.room.status === 'lobby' && (
                    <Button
                        className="w-full"
                        disabled={busy}
                        onClick={() =>
                            void run(() => adminStartCompetition(adminToken), 'Competició iniciada')
                        }
                    >
                        Iniciar competició
                    </Button>
                )}
                {bundle?.room.status === 'voting' &&
                    (bundle.room.current_category_order || 0) < maxCategory && (
                        <Button
                            className="w-full"
                            disabled={busy}
                            onClick={() =>
                                void run(() => adminAdvanceCategory(adminToken), 'Categoria següent')
                            }
                        >
                            Avançar categoria
                        </Button>
                    )}
                {(bundle?.room.status === 'voting' || bundle?.room.status === 'gala') && (
                    <Button
                        className="w-full"
                        disabled={busy}
                        onClick={() =>
                            void run(async () => {
                                try {
                                    await adminStartGala(adminToken, false)
                                } catch (err) {
                                    const msg = friendlyError(err)
                                    if (msg.includes('sense acabar')) {
                                        const ok = window.confirm(
                                            `${msg}\n\nVols iniciar la gala igualment?`,
                                        )
                                        if (ok) await adminStartGala(adminToken, true)
                                        else throw err
                                    } else {
                                        throw err
                                    }
                                }
                                navigate(`/sala/${slug}/gala`)
                            })
                        }
                    >
                        Iniciar gala
                    </Button>
                )}
                <Button
                    variant="ghost"
                    className="w-full"
                    disabled={busy}
                    onClick={() =>
                        void run(
                            () =>
                                adminToggleReveal(
                                    adminToken,
                                    !(bundle?.room.reveal_voter_details ?? false),
                                ),
                            'Visibilitat dels vots actualitzada',
                        )
                    }
                >
                    {bundle?.room.reveal_voter_details ? (
                        <EyeOff className="h-4 w-4" />
                    ) : (
                        <Eye className="h-4 w-4" />
                    )}
                    {bundle?.room.reveal_voter_details
                        ? 'Amagar detall dels votants'
                        : 'Mostrar detall dels votants'}
                </Button>
                <Link to={`/sala/${slug}/resultados`}>
                    <Button variant="secondary" className="w-full">
                        Veure resultats
                    </Button>
                </Link>
                <Link to={`/sala/${slug}/votar`}>
                    <Button variant="ghost" className="w-full">
                        Anar a votar (tu també hi participes)
                    </Button>
                </Link>
                <Button
                    variant="danger"
                    className="w-full"
                    disabled={busy}
                    onClick={() => {
                        if (
                            window.confirm(
                                'Reiniciar la competició? Se supriran tots els vots.',
                            )
                        ) {
                            void run(() => adminResetRoom(adminToken), 'Sala reiniciada')
                        }
                    }}
                >
                    <RotateCcw className="h-4 w-4" /> Reiniciar competició
                </Button>
                <Button
                    variant="ghost"
                    className="w-full"
                    disabled={busy}
                    onClick={() => void run(() => adminFinishRoom(adminToken), 'Sala finalitzada')}
                >
                    Marcar com a finalitzada
                </Button>
            </section>

            <section className="mt-4 rounded-3xl border border-gold/20 bg-fir/40 p-4">
                <h2 className="font-display text-xl">Participants</h2>
                <ul className="mt-3 space-y-2">
                    {(bundle?.participants ?? []).map((p) => (
                        <li
                            key={p.id}
                            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm"
                        >
                            <span className="min-w-0 break-words">
                                {p.name}
                                {p.is_admin ? ' ★' : ''}
                            </span>
                            <span className="shrink-0 text-cream/70">
                                {p.voting_completed ? 'vot lliurat' : 'pendent'} ·{' '}
                                {p.is_connected ? 'online' : 'offline'}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>

            {message && <p className="mt-4 text-center text-sm text-gold">{message}</p>}
        </AppShell>
    )
}
