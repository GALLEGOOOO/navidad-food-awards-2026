import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { RotateCcw, SkipForward } from 'lucide-react'
import { Confetti } from '../components/christmas/Confetti'
import { PodiumStage } from '../components/gala/PodiumStage'
import { Button } from '../components/ui/Button'
import { useRoomSync } from '../hooks/useRoomSync'
import {
    adminResetRoom,
    adminSetGalaStep,
    advanceGalaAuto,
    friendlyError,
    getResults,
    type ContestCategorySlug,
} from '../lib/api'
import { buildGalaBeats } from '../lib/gala'
import { getAdminToken, getSession } from '../lib/storage'
import type { ResultsPayload } from '../lib/types'

const NEW_CONTEST_OPTIONS: Array<{ slug: ContestCategorySlug; label: string; hint: string }> = [
    { slug: 'tapas', label: 'Tapes', hint: '4 plats' },
    { slug: 'canelones', label: 'Canelons', hint: '3 plats' },
    { slug: 'postres', label: 'Postres', hint: '3 plats' },
]

export function GalaPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle, refresh } = useRoomSync(slug, Boolean(session), 1000)
    const [results, setResults] = useState<ResultsPayload | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [pickingContest, setPickingContest] = useState(false)
    const [newCategories, setNewCategories] = useState<ContestCategorySlug[]>([
        'tapas',
        'canelones',
        'postres',
    ])
    const [resetting, setResetting] = useState(false)

    useEffect(() => {
        if (!session) return
        void getResults(slug, session.session_token)
            .then(setResults)
            .catch((err) => setError(friendlyError(err)))
    }, [slug, session?.session_token, bundle?.room.gala_step])

    const beats = useMemo(
        () => (results ? buildGalaBeats(results.categories) : []),
        [results],
    )

    const step = bundle?.room.gala_step ?? 0
    const beatsReady = results !== null && beats.length > 0
    const maxStep = beatsReady ? beats.length - 1 : -1
    const beat = beatsReady ? beats[Math.min(step, maxStep)] : undefined

    // Auto-advance every ~4s so all phones stay on the same podium (Kahoot-like)
    useEffect(() => {
        if (!session?.session_token || bundle?.room.status !== 'gala') return
        if (!beatsReady || step >= maxStep) return
        const id = window.setInterval(() => {
            void advanceGalaAuto(session.session_token).then((res) => {
                if (res.advanced) void refresh()
            })
        }, 1500)
        return () => window.clearInterval(id)
    }, [
        session?.session_token,
        bundle?.room.status,
        step,
        maxStep,
        beatsReady,
        refresh,
    ])

    if (!session) return <Navigate to={`/sala/${slug}`} replace />
    if (bundle && bundle.room.status === 'lobby') {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }
    if (bundle && bundle.room.status === 'voting') {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }

    async function next() {
        if (!adminToken || !beats.length) return
        const nextStep = Math.min(step + 1, maxStep)
        try {
            await adminSetGalaStep(adminToken, nextStep)
            await refresh()
        } catch (err) {
            setError(friendlyError(err))
        }
    }

    function toggleNewCategory(slugCat: ContestCategorySlug) {
        setNewCategories((current) => {
            if (current.includes(slugCat)) {
                if (current.length === 1) return current
                return current.filter((item) => item !== slugCat)
            }
            return [...current, slugCat]
        })
    }

    async function startNewContest() {
        if (!adminToken || newCategories.length === 0) return
        setResetting(true)
        setError(null)
        try {
            const ordered = NEW_CONTEST_OPTIONS.map((o) => o.slug).filter((s) =>
                newCategories.includes(s),
            )
            await adminResetRoom(adminToken, ordered)
            await refresh()
            navigate(`/sala/${slug}/lobby`, { replace: true })
        } catch (err) {
            setError(friendlyError(err))
        } finally {
            setResetting(false)
        }
    }

    const showConfetti = beat?.type === 'podium' && beat.revealedUpTo === 1

    return (
        <div className="relative min-h-dvh overflow-x-hidden bg-pine paper-texture text-cream">
            <Confetti active={Boolean(showConfetti)} />
            <div
                className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 py-6"
                style={{
                    paddingLeft: 'max(1rem, env(safe-area-inset-left))',
                    paddingRight: 'max(1rem, env(safe-area-inset-right))',
                    paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
                    paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
                }}
            >
                <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate font-display text-base text-gold sm:text-lg">
                        Gala Food Awards
                    </p>
                    <Link
                        to={`/sala/${slug}/resultados`}
                        className="self-center text-sm text-cream/70"
                    >
                        Resultats
                    </Link>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${beat?.type}-${step}`}
                            initial={{ opacity: 0, scale: 0.96, y: 18 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.02, y: -12 }}
                            transition={{ duration: 0.4 }}
                            className="w-full"
                        >
                            {!beatsReady && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.3em] text-gold/80">
                                        Gala
                                    </p>
                                    <h1 className="mt-4 font-display text-3xl text-cream">
                                        Preparant el podium…
                                    </h1>
                                </div>
                            )}

                            {beatsReady && beat?.type === 'intro' && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.3em] text-gold/80">
                                        Moment especial
                                    </p>
                                    <h1 className="mt-4 text-balance font-display text-3xl leading-tight sm:text-5xl">
                                        Ha arribat el moment de descobrir els guanyadors
                                    </h1>
                                    <img
                                        src="/images/christmas-village-hero.jpg"
                                        alt=""
                                        className="postcard-frame mx-auto mt-6 h-48 w-full max-w-md rounded-[1.5rem] object-cover"
                                    />
                                </div>
                            )}

                            {beat?.type === 'category-intro' && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.28em] text-gold/80">
                                        Podium
                                    </p>
                                    <h1 className="mt-3 break-words font-display text-4xl text-cream sm:text-5xl">
                                        {beat.category.name}
                                    </h1>
                                    <p className="mt-3 text-cream/75">
                                        Primer el 3r, després el 2n i finalment el 1r
                                    </p>
                                </div>
                            )}

                            {beat?.type === 'podium' && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.25em] text-gold">
                                        {beat.category.name}
                                        {beat.revealedUpTo === 3 && ' · 3r lloc'}
                                        {beat.revealedUpTo === 2 && ' · 2n lloc'}
                                        {beat.revealedUpTo === 1 && ' · 1r lloc'}
                                    </p>
                                    <PodiumStage
                                        ranked={beat.ranked}
                                        revealedUpTo={beat.revealedUpTo}
                                    />
                                    {beat.revealedUpTo === 1 && (
                                        <p className="mt-6 font-display text-xl text-gold">
                                            Enhorabona!
                                        </p>
                                    )}
                                </div>
                            )}

                            {beat?.type === 'finale' && (
                                <div>
                                    <h1 className="font-display text-4xl text-gold">Bon Nadal!</h1>
                                    <p className="mt-3 text-cream/80">
                                        Gràcies per cuinar, votar i celebrar junts.
                                    </p>
                                    <Link
                                        to={`/sala/${slug}/resultados`}
                                        className="mt-6 inline-block"
                                    >
                                        <Button>Veure resultats complets</Button>
                                    </Link>

                                    {adminToken && !pickingContest && (
                                        <div className="mx-auto mt-4 max-w-sm">
                                            <Button
                                                variant="secondary"
                                                className="w-full"
                                                onClick={() => setPickingContest(true)}
                                            >
                                                <RotateCcw className="h-4 w-4" /> Nou concurs
                                            </Button>
                                            <p className="mt-2 text-sm text-cream/60">
                                                Mateixa sala i mateixes persones. Triaràs què votar
                                                ara.
                                            </p>
                                        </div>
                                    )}

                                    {adminToken && pickingContest && (
                                        <div className="mx-auto mt-5 max-w-sm rounded-3xl border border-gold/25 bg-fir/50 p-4 text-left">
                                            <p className="font-display text-xl text-cream">
                                                Què voleu votar ara?
                                            </p>
                                            <p className="mt-1 text-xs text-cream/65">
                                                Esborrarem els vots anteriors. La gent es queda a la
                                                sala.
                                            </p>
                                            <div className="mt-3 space-y-2">
                                                {NEW_CONTEST_OPTIONS.map((option) => {
                                                    const checked = newCategories.includes(
                                                        option.slug,
                                                    )
                                                    return (
                                                        <label
                                                            key={option.slug}
                                                            className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-3 py-3 ${
                                                                checked
                                                                    ? 'border-gold/50 bg-pine/60'
                                                                    : 'border-white/10 bg-pine/30'
                                                            }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                className="mt-1 h-5 w-5 accent-[#D4AF69]"
                                                                checked={checked}
                                                                onChange={() =>
                                                                    toggleNewCategory(option.slug)
                                                                }
                                                            />
                                                            <span>
                                                                <span className="block font-display text-lg text-cream">
                                                                    {option.label}
                                                                </span>
                                                                <span className="block text-xs text-cream/65">
                                                                    {option.hint}
                                                                </span>
                                                            </span>
                                                        </label>
                                                    )
                                                })}
                                            </div>
                                            <Button
                                                className="mt-4 w-full"
                                                disabled={resetting || newCategories.length === 0}
                                                onClick={() => void startNewContest()}
                                            >
                                                {resetting
                                                    ? 'Preparant…'
                                                    : 'Començar nou concurs'}
                                            </Button>
                                            <button
                                                type="button"
                                                className="mt-2 w-full text-sm text-cream/60"
                                                onClick={() => setPickingContest(false)}
                                                disabled={resetting}
                                            >
                                                Cancel·lar
                                            </button>
                                        </div>
                                    )}

                                    {!adminToken && (
                                        <p className="mt-4 text-sm text-cream/60">
                                            Si l&apos;amfitrió inicia un nou concurs, tornareu tots
                                            a la sala.
                                        </p>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {adminToken && beat?.type !== 'finale' && (
                    <Button className="mt-4 w-full" onClick={() => void next()}>
                        <SkipForward className="h-4 w-4" /> Següent revelació
                    </Button>
                )}
                {!adminToken && beat?.type !== 'finale' && (
                    <p className="mt-4 text-center text-sm text-cream/60">
                        Tothom veu el mateix podium en directe…
                    </p>
                )}
                {error && <p className="mt-2 text-center text-sm text-holly">{error}</p>}
            </div>
        </div>
    )
}
