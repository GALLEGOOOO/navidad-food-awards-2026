import { useMemo } from 'react'

export function Confetti({ active }: { active: boolean }) {
    const pieces = useMemo(
        () =>
            Array.from({ length: 48 }, (_, i) => ({
                id: i,
                left: `${(i * 13) % 100}%`,
                delay: `${(i % 10) * 0.08}s`,
                color: ['#D4AF69', '#A52A32', '#F7F0E3', '#234C38'][i % 4],
                rot: i * 27,
            })),
        [],
    )

    if (!active) return null

    return (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
            {pieces.map((p) => (
                <span
                    key={p.id}
                    className="absolute top-[-10px] h-2 w-2 animate-[confetti_2.8s_ease-out_forwards]"
                    style={{
                        left: p.left,
                        background: p.color,
                        animationDelay: p.delay,
                        transform: `rotate(${p.rot}deg)`,
                    }}
                />
            ))}
            <style>{`
                @keyframes confetti {
                    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(110vh) rotate(540deg); opacity: 0.2; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .animate-\\[confetti_2\\.8s_ease-out_forwards\\] { animation: none; opacity: 0; }
                }
            `}</style>
        </div>
    )
}
