import { useEffect, useState } from 'react'

/** Local 3 → 2 → 1 (ignores phone clock skew vs server). */
export function GalaCountdown(_props: { endsAt: string }) {
    const [seconds, setSeconds] = useState(3)

    useEffect(() => {
        const started = Date.now()
        function tick() {
            const elapsed = Date.now() - started
            setSeconds(Math.max(0, 3 - Math.floor(elapsed / 1000)))
        }
        tick()
        const id = window.setInterval(tick, 100)
        return () => window.clearInterval(id)
    }, [])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pine/95 p-6 text-center">
            <div>
                <p className="text-sm uppercase tracking-[0.3em] text-gold/80">Preparats…</p>
                <h2 className="mt-4 font-display text-3xl text-cream sm:text-4xl">
                    La gala començarà en
                </h2>
                <p className="mt-6 font-display text-7xl text-gold">{seconds > 0 ? seconds : '!'}</p>
            </div>
        </div>
    )
}
