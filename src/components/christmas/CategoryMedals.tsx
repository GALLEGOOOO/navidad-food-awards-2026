const MEDALS = [
    { key: 'tapas', label: 'Tapes', emoji: '🧀' },
    { key: 'canelones', label: 'Canelons', emoji: '🍝' },
    { key: 'postres', label: 'Postres', emoji: '🍮' },
] as const

export function CategoryMedals({
    active,
}: {
    active?: Array<'tapas' | 'canelones' | 'postres'>
}) {
    const list = active?.length
        ? MEDALS.filter((m) => active.includes(m.key))
        : [...MEDALS]

    return (
        <div className="flex flex-wrap items-start justify-center gap-5">
            {list.map((medal) => (
                <div key={medal.key} className="flex w-20 flex-col items-center gap-2">
                    <div className="icon-medal text-2xl" aria-hidden>
                        {medal.emoji}
                    </div>
                    <span className="text-center text-xs font-medium tracking-wide text-cream/80">
                        {medal.label}
                    </span>
                </div>
            ))}
        </div>
    )
}
