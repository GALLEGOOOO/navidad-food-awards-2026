import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Music, SkipForward } from 'lucide-react'
import { Confetti } from '../components/christmas/Confetti'
import { Button } from '../components/ui/Button'
import { useRoomSync } from '../hooks/useRoomSync'
import { adminSetGalaStep, friendlyError, getResults } from '../lib/api'
import { buildGalaBeats, playSoftChime } from '../lib/gala'
import { formatPlace, formatScore } from '../lib/scoring'
import { getAdminToken, getSession } from '../lib/storage'
import type { ResultsPayload } from '../lib/types'

export function GalaPage() {
    const { slug = '' } = useParams()
    const session = getSession(slug)
    const adminToken = getAdminToken(slug)
    const { bundle, refresh } = useRoomSync(slug, Boolean(session))
    const [results, setResults] = useState<ResultsPayload | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [musicOn, setMusicOn] = useState(false)

    useEffect(() => {
        if (!session) return
        void getResults(slug, session.session_token)
            .then(setResults)
            .catch((err) => setError(friendlyError(err)))
    }, [slug, session, bundle?.room.gala_step])

    const beats = useMemo(
        () => (results ? buildGalaBeats(results.categories) : []),
        [results],
    )

    const step = bundle?.room.gala_step ?? 0
    const beat = beats[Math.min(step, Math.max(beats.length - 1, 0))]

    if (!session) return <Navigate to={`/sala/${slug}`} replace />
    if (bundle && bundle.room.status === 'lobby') {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }
    if (bundle && bundle.room.status === 'voting') {
        return <Navigate to={`/sala/${slug}/lobby`} replace />
    }

    async function next() {
        if (!adminToken || !beats.length) return
        const nextStep = Math.min(step + 1, beats.length - 1)
        try {
            await adminSetGalaStep(adminToken, nextStep)
            await refresh()
            if (musicOn) playSoftChime()
        } catch (err) {
            setError(friendlyError(err))
        }
    }

    const showConfetti = beat?.type === 'place' && beat.place === 1

    return (
        <div className="relative min-h-dvh overflow-hidden bg-pine paper-texture text-cream">
            <Confetti active={Boolean(showConfetti)} />
            <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 py-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="font-display text-lg text-gold">Gala Food Awards</p>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            className="!min-h-10 !px-3 !py-2 text-sm"
                            onClick={() => {
                                setMusicOn(true)
                                playSoftChime()
                            }}
                        >
                            <Music className="h-4 w-4" /> Música
                        </Button>
                        <Link to={`/sala/${slug}/resultados`} className="text-sm text-cream/70 self-center">
                            Resultats
                        </Link>
                    </div>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center text-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${beat?.type}-${step}`}
                            initial={{ opacity: 0, scale: 0.96, y: 18 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.02, y: -12 }}
                            transition={{ duration: 0.45 }}
                            className="w-full"
                        >
                            {!beat || beat.type === 'intro' ? (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.3em] text-gold/80">
                                        Moment especial
                                    </p>
                                    <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                                        Ha arribat el moment de descobrir els guanyadors
                                    </h1>
                                    <img
                                        src="/images/christmas-village-hero.jpg"
                                        alt=""
                                        className="mx-auto mt-6 h-48 w-full max-w-md rounded-[1.5rem] object-cover postcard-frame"
                                    />
                                </div>
                            ) : null}

                            {beat?.type === 'category-intro' && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.28em] text-gold/80">
                                        Podium · Categoria
                                    </p>
                                    <h1 className="mt-3 font-display text-5xl text-cream">
                                        {beat.category.name}
                                    </h1>
                                    <p className="mt-3 text-cream/75">
                                        Revelarem 3r, 2n i 1r lloc d&apos;aquest concurs
                                    </p>
                                </div>
                            )}

                            {beat?.type === 'place' && (
                                <div
                                    className={`rounded-[2rem] border p-6 ${
                                        beat.place === 1
                                            ? 'border-gold bg-gradient-to-b from-gold/25 to-fir/40'
                                            : beat.place === 2
                                              ? 'border-cream/40 bg-fir/50'
                                              : 'border-gold/25 bg-pine/60'
                                    }`}
                                >
                                    <p className="text-sm uppercase tracking-[0.25em] text-gold">
                                        {beat.category.name} ·{' '}
                                        {beat.place === 1 ? '1r' : beat.place === 2 ? '2n' : '3r'} lloc
                                        {beat.dishes.some((d) => d.tied) ? ' (empat)' : ''}
                                    </p>
                                    <div className="mt-4 space-y-4">
                                        {beat.dishes.map((dish) => (
                                            <div key={dish.id}>
                                                <h1
                                                    className={`font-display ${
                                                        beat.place === 1
                                                            ? 'text-4xl text-gold sm:text-5xl'
                                                            : 'text-3xl sm:text-4xl'
                                                    }`}
                                                >
                                                    {dish.label}
                                                </h1>
                                                <p className="mt-2 text-2xl text-cream">
                                                    {formatScore(dish.overall_average)} / 5
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                    {beat.place === 1 && (
                                        <p className="mt-4 font-display text-xl text-gold">
                                            {beat.dishes.length > 1
                                                ? 'Enhorabona als plats campions!'
                                                : 'Enhorabona al plat campió!'}
                                        </p>
                                    )}
                                </div>
                            )}

                            {beat?.type === 'category-table' && (
                                <div className="rounded-[1.75rem] border border-gold/25 bg-fir/45 p-5 text-left">
                                    <h2 className="font-display text-2xl text-gold">
                                        Classificació · {beat.category.name}
                                    </h2>
                                    <ul className="mt-4 space-y-2">
                                        {beat.category.dishes.map((dish) => (
                                            <li
                                                key={dish.id}
                                                className="flex items-center justify-between rounded-2xl bg-pine/50 px-3 py-2"
                                            >
                                                <span>
                                                    {formatPlace(dish.rank)} {dish.label}
                                                    {dish.tied ? ' · empat' : ''}
                                                </span>
                                                <span className="text-gold">
                                                    {formatScore(dish.overall_average)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {beat?.type === 'finale' && (
                                <div>
                                    <h1 className="font-display text-4xl text-gold">
                                        Bon Nadal!
                                    </h1>
                                    <p className="mt-3 text-cream/80">
                                        Gràcies per cuinar, votar i celebrar junts.
                                    </p>
                                    <Link to={`/sala/${slug}/resultados`} className="mt-6 inline-block">
                                        <Button>Veure resultats complets</Button>
                                    </Link>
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
                {!adminToken && (
                    <p className="mt-4 text-center text-sm text-cream/60">
                        L&apos;amfitrió controla el ritme de la gala…
                    </p>
                )}
                {error && <p className="mt-2 text-center text-sm text-holly">{error}</p>}
            </div>
        </div>
    )
}
