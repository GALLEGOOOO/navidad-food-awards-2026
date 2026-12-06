export function VoteCounter({
    completed,
    total,
}: {
    completed: number
    total: number
}) {
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0
    return (
        <div className="rounded-3xl border border-gold/25 bg-fir/45 p-4 text-center">
            <p className="text-xs uppercase tracking-[0.22em] text-gold/80">Vots lliurats</p>
            <p className="mt-2 font-display text-4xl text-cream">
                {completed}
                <span className="text-gold">/{total}</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
            </div>
            {completed < total ? (
                <p className="mt-2 text-sm text-cream/70">
                    Esperant {total - completed} persona{total - completed === 1 ? '' : 'es'}…
                </p>
            ) : (
                <p className="mt-2 text-sm text-gold">Tothom ha acabat!</p>
            )}
        </div>
    )
}
