import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { useRoomSync } from '../hooks/useRoomSync'
import { adminToggleReveal, friendlyError, getResults } from '../lib/api'
import { assignRanks, formatPlace, formatScore } from '../lib/scoring'
import { getAdminToken, getSession } from '../lib/storage'
import type { ResultsPayload } from '../lib/types'

export function ResultsPage() {
    const { slug = '' } = useParams()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle } = useRoomSync(slug, Boolean(session), 1500)
    const [results, setResults] = useState<ResultsPayload | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)

    async function load() {
        if (!session) return
        try {
            const data = await getResults(slug, session.session_token)
            setResults(data)
        } catch (err) {
            setError(friendlyError(err))
        }
    }

    useEffect(() => {
        void load()
    }, [slug, session?.session_token])

    if (!session) return <Navigate to={`/sala/${slug}`} replace />

    async function toggleEye() {
        if (!adminToken) return
        setBusy(true)
        try {
            await adminToggleReveal(adminToken, !(results?.reveal_voter_details ?? false))
            await load()
        } catch (err) {
            setError(friendlyError(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <AppShell dense>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-gold/80">Classificacions</p>
                    <h1 className="font-display text-3xl text-cream">Resultats</h1>
                </div>
                <div className="flex flex-col items-end gap-2">
                    {adminToken && (
                        <Button
                            variant="ghost"
                            className="!min-h-10 !px-3 !py-2"
                            disabled={busy}
                            onClick={() => void toggleEye()}
                        >
                            {results?.reveal_voter_details ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </Button>
                    )}
                    {bundle?.room.status === 'gala' ? (
                        <Link to={`/sala/${slug}/gala`} className="text-sm text-cream/70">
                            Tornar a la gala
                        </Link>
                    ) : (
                        <Link to={`/sala/${slug}/lobby`} className="text-sm text-cream/70">
                            Sala
                        </Link>
                    )}
                </div>
            </div>

            <p className="mt-2 text-sm text-cream/70">
                Classificació per categoria. Els empats es mostren sense alterar les puntuacions.
                {adminToken
                    ? ' La icona de l\'ull mostra o amaga qui ha votat cada nota.'
                    : ''}
            </p>

            <div className="mt-5 space-y-5">
                {(results?.categories ?? []).map((category) => {
                    const ranked = assignRanks(category.dishes)
                    return (
                        <section
                            key={category.id}
                            className="rounded-3xl border border-gold/25 bg-fir/45 p-4"
                        >
                            <h2 className="font-display text-2xl text-gold">{category.name}</h2>
                            <ul className="mt-3 space-y-3">
                                {ranked.map((dish) => (
                                    <li key={dish.id} className="rounded-2xl bg-pine/55 p-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="break-words font-semibold leading-snug">
                                                    {formatPlace(dish.rank)} {dish.label}
                                                    {dish.tied ? ' · empat' : ''}
                                                </p>
                                                <p className="text-xs text-cream/65">
                                                    {dish.vote_count} vot(s)
                                                </p>
                                            </div>
                                            <p className="shrink-0 text-xl text-gold">
                                                {formatScore(dish.overall_average)}
                                            </p>
                                        </div>
                                        <ul className="mt-2 space-y-1 text-sm text-cream/80">
                                            {dish.criteria_averages.map((c) => (
                                                <li key={c.criterion_id}>
                                                    <div className="flex justify-between">
                                                        <span>{c.name}</span>
                                                        <span>{formatScore(c.average)}</span>
                                                    </div>
                                                    {results?.reveal_voter_details &&
                                                        adminToken &&
                                                        c.votes.length > 0 && (
                                                            <ul className="mt-1 space-y-0.5 rounded-xl bg-black/15 px-2 py-1 text-xs text-cream/70">
                                                                {c.votes.map((v) => (
                                                                    <li
                                                                        key={`${c.criterion_id}-${v.participant_name}`}
                                                                        className="flex justify-between"
                                                                    >
                                                                        <span>{v.participant_name}</span>
                                                                        <span>
                                                                            {formatScore(v.score)}
                                                                        </span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )
                })}
            </div>

            {error && <p className="mt-4 text-center text-sm text-holly">{error}</p>}
        </AppShell>
    )
}
