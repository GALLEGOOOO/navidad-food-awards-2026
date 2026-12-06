import { useId, useRef } from 'react'

interface StarRatingProps {
    value: number | null
    onChange: (value: number) => void
    label: string
}

function scoreFromPointer(starIndex: number, clientX: number, element: HTMLElement): number {
    const rect = element.getBoundingClientRect()
    const ratio = (clientX - rect.left) / Math.max(rect.width, 1)
    return ratio < 0.5 ? starIndex - 0.5 : starIndex
}

export function StarRating({ value, onChange, label }: StarRatingProps) {
    const rawId = useId().replace(/:/g, '')
    const activeStar = useRef<number | null>(null)

    return (
        <div className="rounded-2xl border border-gold/20 bg-pine/40 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
                <span className="font-display text-lg text-cream">{label}</span>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-sm text-gold">
                    {value != null ? `${value.toLocaleString('ca-ES')} / 5` : '—'}
                </span>
            </div>
            <div
                role="slider"
                aria-label={label}
                aria-valuemin={0.5}
                aria-valuemax={5}
                aria-valuenow={value ?? undefined}
                className="flex touch-manipulation select-none justify-between gap-1"
            >
                {Array.from({ length: 5 }, (_, index) => {
                    const starIndex = index + 1
                    const filled = value != null && value >= starIndex
                    const half = value != null && value >= starIndex - 0.5 && value < starIndex
                    const gradientId = `${rawId}-half-${starIndex}`

                    return (
                        <button
                            key={starIndex}
                            type="button"
                            aria-label={`${starIndex} estrelles (esquerra = mitja)`}
                            className="relative h-14 min-w-0 flex-1 rounded-xl active:scale-95"
                            onClick={(event) => {
                                onChange(scoreFromPointer(starIndex, event.clientX, event.currentTarget))
                            }}
                            onPointerDown={(event) => {
                                activeStar.current = starIndex
                                event.currentTarget.setPointerCapture(event.pointerId)
                                onChange(scoreFromPointer(starIndex, event.clientX, event.currentTarget))
                            }}
                            onPointerMove={(event) => {
                                if (activeStar.current !== starIndex) return
                                onChange(scoreFromPointer(starIndex, event.clientX, event.currentTarget))
                            }}
                            onPointerUp={() => {
                                activeStar.current = null
                            }}
                            onPointerCancel={() => {
                                activeStar.current = null
                            }}
                        >
                            <svg viewBox="0 0 24 24" className="pointer-events-none h-full w-full drop-shadow">
                                <defs>
                                    <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
                                        <stop offset="50%" stopColor="#D4AF69" />
                                        <stop offset="50%" stopColor="rgba(247,240,227,0.18)" />
                                    </linearGradient>
                                </defs>
                                <path
                                    d="M12 2.5l2.9 6.1 6.6.7-5 4.6 1.4 6.5L12 17.8 6.1 20.4 7.5 13.9l-5-4.6 6.6-.7L12 2.5z"
                                    fill={
                                        filled
                                            ? '#D4AF69'
                                            : half
                                              ? `url(#${gradientId})`
                                              : 'rgba(247,240,227,0.18)'
                                    }
                                    stroke="#D4AF69"
                                    strokeWidth="0.8"
                                />
                            </svg>
                        </button>
                    )
                })}
            </div>
            <p className="mt-2 text-center text-xs text-cream/55">
                Toc esquerre = mitja · toc dret = sencera
            </p>
        </div>
    )
}
