import { useEffect, useState } from 'react'

export function GalaCountdown({ endsAt }: { endsAt: string }) {
    const [seconds, setSeconds] = useState(3)

    useEffect(() => {
        function tick() {
            const left = Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000))
            setSeconds(left)
        }
        tick()
        const id = window.setInterval(tick, 200)
        return () => window.clearInterval(id)
    }, [endsAt])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pine/95 p-6 text-center">
            <div>
                <p className="text-sm uppercase tracking-[0.3em] text-gold/80">Preparats…</p>
                <h2 className="mt-4 font-display text-3xl text-cream sm:text-4xl">
                    La gala començarà en
                </h2>
                <p className="mt-6 font-display text-7xl text-gold">{seconds || '!'}</p>
            </div>
        </div>
    )
}
