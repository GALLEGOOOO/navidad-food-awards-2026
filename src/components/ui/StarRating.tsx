import { useId } from 'react'

interface StarRatingProps {
    value: number | null
    onChange: (value: number) => void
    label: string
}

export function StarRating({ value, onChange, label }: StarRatingProps) {
    const id = useId()

    return (
        <div className="rounded-2xl border border-gold/20 bg-pine/40 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
                <label htmlFor={`${id}-stars`} className="font-display text-lg text-cream">
                    {label}
                </label>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-sm text-gold">
                    {value ? `${value.toLocaleString('ca-ES')} / 5` : '—'}
                </span>
            </div>
            <div
                id={`${id}-stars`}
                role="slider"
                aria-label={label}
                aria-valuemin={0.5}
                aria-valuemax={5}
                aria-valuenow={value ?? undefined}
                className="flex touch-manipulation justify-between gap-1"
            >
                {Array.from({ length: 5 }, (_, index) => {
                    const starIndex = index + 1
                    const filled = value !== null && value >= starIndex
                    const half = value !== null && value >= starIndex - 0.5 && value < starIndex

                    return (
                        <div key={starIndex} className="relative h-12 flex-1">
                            <button
                                type="button"
                                aria-label={`${starIndex - 0.5} estrelles`}
                                className="absolute inset-y-0 left-0 z-10 w-1/2"
                                onClick={() => onChange(starIndex - 0.5)}
                            />
                            <button
                                type="button"
                                aria-label={`${starIndex} estrelles`}
                                className="absolute inset-y-0 right-0 z-10 w-1/2"
                                onClick={() => onChange(starIndex)}
                            />
                            <svg viewBox="0 0 24 24" className="h-12 w-full drop-shadow">
                                <defs>
                                    <linearGradient id={`${id}-half-${starIndex}`}>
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
                                              ? `url(#${id}-half-${starIndex})`
                                              : 'rgba(247,240,227,0.18)'
                                    }
                                    stroke="#D4AF69"
                                    strokeWidth="0.8"
                                />
                            </svg>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
