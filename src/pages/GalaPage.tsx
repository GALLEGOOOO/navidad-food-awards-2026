import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Music, SkipForward } from 'lucide-react'
import { Confetti } from '../components/christmas/Confetti'
import { PodiumStage } from '../components/gala/PodiumStage'
import { Button } from '../components/ui/Button'
import { useRoomSync } from '../hooks/useRoomSync'
import {
    adminSetGalaStep,
    advanceGalaAuto,
    friendlyError,
    getResults,
} from '../lib/api'
import { buildGalaBeats, playSoftChime } from '../lib/gala'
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
    }, [slug, session?.session_token, bundle?.room.gala_step])

    const beats = useMemo(
        () => (results ? buildGalaBeats(results.categories) : []),
        [results],
    )

    const step = bundle?.room.gala_step ?? 0
    const beat = beats[Math.min(step, Math.max(beats.length - 1, 0))]
    const maxStep = Math.max(beats.length - 1, 0)

    // Auto-advance every ~4s so all phones stay on the same podium (Kahoot-like)
    useEffect(() => {
        if (!session?.session_token || bundle?.room.status !== 'gala') return
        if (step >= maxStep) return
        const id = window.setInterval(() => {
            void advanceGalaAuto(session.session_token).then((res) => {
                if (res.advanced) void refresh()
            })
        }, 1500)
        return () => window.clearInterval(id)
    }, [session?.session_token, bundle?.room.status, step, maxStep, refresh])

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
            if (musicOn) playSoftChime()
        } catch (err) {
            setError(friendlyError(err))
        }
    }

    const showConfetti = beat?.type === 'podium' && beat.revealedUpTo === 1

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
                        <Link
                            to={`/sala/${slug}/resultados`}
                            className="self-center text-sm text-cream/70"
                        >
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
                            transition={{ duration: 0.4 }}
                            className="w-full"
                        >
                            {(!beat || beat.type === 'intro') && (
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
                                        className="postcard-frame mx-auto mt-6 h-48 w-full max-w-md rounded-[1.5rem] object-cover"
                                    />
                                </div>
                            )}

                            {beat?.type === 'category-intro' && (
                                <div>
                                    <p className="text-sm uppercase tracking-[0.28em] text-gold/80">
                                        Podium
                                    </p>
                                    <h1 className="mt-3 font-display text-5xl text-cream">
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
