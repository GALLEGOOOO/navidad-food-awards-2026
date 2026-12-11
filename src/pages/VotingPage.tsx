import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { StarRating } from '../components/ui/StarRating'
import { useGalaSync } from '../hooks/useGalaSync'
import { useRoomSync } from '../hooks/useRoomSync'
import {
    adminAdvanceCategory,
    completeVoting,
    friendlyError,
    getMyVotes,
    setProgress,
    upsertVote,
} from '../lib/api'
import { getAdminToken, getSession } from '../lib/storage'
import type { Category, Dish } from '../lib/types'

type FlatDish = {
    dish: Dish
    category: Category
    globalIndex: number
}

export function VotingPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const sessionToken = session?.session_token
    const { bundle, loading, refresh } = useRoomSync(slug, Boolean(session))
    useGalaSync(slug, Boolean(session))
    const [scores, setScores] = useState<Record<string, number>>({})
    const [index, setIndex] = useState(0)
    const [ready, setReady] = useState(false)
    const [saving, setSaving] = useState(false)
    const [confirming, setConfirming] = useState(false)
    const [advancing, setAdvancing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [progressRestored, setProgressRestored] = useState(false)

    useEffect(() => {
        if (!sessionToken) return
        let cancelled = false
        void (async () => {
            try {
                const votes = await getMyVotes(sessionToken)
                if (cancelled) return
                const map: Record<string, number> = {}
                for (const vote of votes) {
                    map[`${vote.dish_id}:${vote.criterion_id}`] = Number(vote.score)
                }
                setScores(map)
            } catch (err) {
                if (!cancelled) setError(friendlyError(err))
            } finally {
                if (!cancelled) setReady(true)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [sessionToken])

    const flatDishes: FlatDish[] = useMemo(() => {
        if (!bundle) return []
        const list: FlatDish[] = []
        const cats = [...bundle.categories].sort((a, b) => a.sort_order - b.sort_order)
        let i = 0
        for (const category of cats) {
            const dishes = [...category.dishes].sort((a, b) => a.sort_order - b.sort_order)
            for (const dish of dishes) {
                list.push({ dish, category, globalIndex: i })
                i += 1
            }
        }
        return list
    }, [bundle])

    const unlockedMaxIndex = useMemo(() => {
        if (!bundle) return -1
        const unlocked = flatDishes.filter(
            (item) => item.category.sort_order <= bundle.room.current_category_order,
        )
        return unlocked.length - 1
    }, [bundle, flatDishes])

    const maxCategoryOrder = useMemo(
        () => Math.max(...(bundle?.categories.map((c) => c.sort_order) ?? [0]), 0),
        [bundle],
    )

    useEffect(() => {
        if (!ready || progressRestored || flatDishes.length === 0 || unlockedMaxIndex < 0) return
        const firstIncomplete = flatDishes.findIndex((item) => {
            if (item.globalIndex > unlockedMaxIndex) return false
            return !item.category.criteria.every(
                (c) => scores[`${item.dish.id}:${c.id}`] !== undefined,
            )
        })
        const restored =
            firstIncomplete >= 0 ? firstIncomplete : Math.max(0, unlockedMaxIndex)
        setIndex(Math.min(restored, unlockedMaxIndex))
        setProgressRestored(true)
    }, [ready, progressRestored, flatDishes, unlockedMaxIndex, scores])

    useEffect(() => {
        if (unlockedMaxIndex < 0) return
        setIndex((current) => Math.min(current, Math.max(0, unlockedMaxIndex)))
    }, [unlockedMaxIndex])

    if (!session) return <Navigate to={`/sala/${slug}`} replace />
    if (bundle?.room.status === 'lobby') return <Navigate to={`/sala/${slug}/lobby`} replace />
    if (bundle?.room.status === 'gala') return <Navigate to={`/sala/${slug}/gala`} replace />

    const me = bundle?.participants.find((p) => p.id === session.participant_id)
    if (me?.voting_completed) {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }

    const current = flatDishes[index]
    const categoryDishes = current
        ? flatDishes.filter((d) => d.category.id === current.category.id)
        : []
    const localNumber = current
        ? categoryDishes.findIndex((d) => d.dish.id === current.dish.id) + 1
        : 0

    const nextCategory = bundle?.categories.find(
        (c) => c.sort_order === (bundle.room.current_category_order ?? 0) + 1,
    )
    const atUnlockedEnd = index >= unlockedMaxIndex && index < flatDishes.length - 1
    const canHostAdvance =
        Boolean(adminToken) &&
        bundle?.room.status === 'voting' &&
        (bundle.room.current_category_order ?? 0) < maxCategoryOrder &&
        atUnlockedEnd

    function scoreKey(dishId: string, criterionId: string) {
        return `${dishId}:${criterionId}`
    }

    async function onScore(criterionId: string, value: number) {
        if (!session || !current) return
        const key = scoreKey(current.dish.id, criterionId)
        const previous = scores[key]
        setScores((prev) => ({ ...prev, [key]: value }))
        setSaving(true)
        setError(null)
        try {
            await upsertVote(session.session_token, current.dish.id, criterionId, value)
        } catch (err) {
            setScores((prev) => {
                const next = { ...prev }
                if (previous === undefined) delete next[key]
                else next[key] = previous
                return next
            })
            setError(friendlyError(err))
        } finally {
            setSaving(false)
        }
    }

    const dishComplete =
        !!current &&
        current.category.criteria.every(
            (c) => scores[scoreKey(current.dish.id, c.id)] !== undefined,
        )

    async function goNext() {
        if (!session || !current || !dishComplete) return
        const atLastDish = index >= flatDishes.length - 1
        if (atLastDish) {
            setConfirming(true)
            return
        }
        if (index >= unlockedMaxIndex) {
            if (adminToken) {
                setError('Obre la categoria següent amb el botó d\'amfitrió.')
            } else {
                setError('Espera que l\'amfitrió obri la categoria següent.')
            }
            return
        }
        const next = index + 1
        setIndex(next)
        await setProgress(session.session_token, next)
    }

    async function goBack() {
        if (!session || index === 0) return
        const prev = index - 1
        setIndex(prev)
        await setProgress(session.session_token, prev)
    }

    async function openNextCategory() {
        if (!adminToken) return
        setAdvancing(true)
        setError(null)
        try {
            await adminAdvanceCategory(adminToken)
            await refresh()
            setError(null)
        } catch (err) {
            setError(friendlyError(err))
        } finally {
            setAdvancing(false)
        }
    }

    async function submitAll() {
        if (!session) return
        setSaving(true)
        try {
            await completeVoting(session.session_token)
            navigate(`/sala/${slug}/gracias`)
        } catch (err) {
            setError(friendlyError(err))
            setConfirming(false)
        } finally {
            setSaving(false)
        }
    }

    if (loading || !ready || !current) {
        return (
            <AppShell dense>
                <p className="text-center text-cream/80">Carregant les teves valoracions…</p>
            </AppShell>
        )
    }

    if (bundle && bundle.room.current_category_order < 1) {
        return (
            <AppShell dense>
                <p className="text-center">Esperant que l&apos;amfitrió obri les votacions…</p>
            </AppShell>
        )
    }

    return (
        <AppShell dense>
            <div className="mb-4">
                <div className="flex items-center justify-between text-sm text-cream/70">
                    <span>{current.category.name}</span>
                    <span>
                        {index + 1} / {flatDishes.length}
                    </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                        className="h-full rounded-full bg-gold transition-all"
                        style={{ width: `${((index + 1) / flatDishes.length) * 100}%` }}
                    />
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={current.dish.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.28 }}
                    className="rounded-3xl border border-gold/25 bg-fir/50 p-5"
                >
                    <p className="text-sm uppercase tracking-[0.2em] text-gold/80">
                        {current.category.name} {localNumber} de {categoryDishes.length}
                    </p>
                    <h1 className="mt-2 break-words font-display text-2xl leading-tight text-cream sm:text-3xl">
                        {current.dish.label}
                    </h1>
                    <p className="mt-1 text-sm text-cream/70">
                        Valora tots els criteris per continuar.
                    </p>

                    <div className="mt-5 space-y-3">
                        {[...current.category.criteria]
                            .sort((a, b) => a.sort_order - b.sort_order)
                            .map((criterion) => (
                                <StarRating
                                    key={criterion.id}
                                    label={criterion.name}
                                    value={scores[scoreKey(current.dish.id, criterion.id)] ?? null}
                                    onChange={(value) => void onScore(criterion.id, value)}
                                />
                            ))}
                    </div>
                </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex gap-3">
                <Button variant="ghost" className="flex-1" disabled={index === 0} onClick={() => void goBack()}>
                    Enrere
                </Button>
                <Button
                    className="flex-1 px-3 text-sm leading-tight sm:text-base"
                    disabled={!dishComplete || saving}
                    onClick={() => void goNext()}
                >
                    {index >= flatDishes.length - 1
                        ? 'Lliurar'
                        : index >= unlockedMaxIndex
                          ? 'Esperar…'
                          : 'Següent'}
                </Button>
            </div>

            {canHostAdvance && (
                <Button
                    className="mt-3 w-full"
                    disabled={advancing}
                    onClick={() => void openNextCategory()}
                >
                    {advancing
                        ? 'Obrint…'
                        : `Obrir categoria: ${nextCategory?.name ?? 'següent'}`}
                </Button>
            )}

            {atUnlockedEnd && !adminToken && (
                <p className="mt-3 text-center text-sm text-cream/70">
                    Has acabat les {current.category.name.toLowerCase()}. Espera que l&apos;amfitrió
                    obri la categoria següent.
                </p>
            )}

            {error && <p className="mt-3 text-center text-sm text-holly">{error}</p>}
            {saving && <p className="mt-2 text-center text-xs text-cream/60">Desant…</p>}

            {confirming && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center"
                    style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
                >
                    <div className="w-full max-w-md rounded-3xl bg-cream p-5 text-pine">
                        <h2 className="font-display text-2xl">Lliurar totes les votacions?</h2>
                        <p className="mt-2 text-sm text-warm">
                            Podràs esperar la gala, però ja no podràs canviar les puntuacions.
                        </p>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-3">
                            <Button
                                variant="ghost"
                                className="w-full flex-1 !text-pine"
                                onClick={() => setConfirming(false)}
                            >
                                Continuar editant
                            </Button>
                            <Button className="w-full flex-1" onClick={() => void submitAll()}>
                                Confirmar
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppShell>
    )
}
