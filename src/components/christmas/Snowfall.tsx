import { useMemo } from 'react'

export function Snowfall({ count = 36 }: { count?: number }) {
    const flakes = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                id: i,
                left: `${(i * 17) % 100}%`,
                delay: `${(i % 12) * 0.45}s`,
                duration: `${10 + (i % 8)}s`,
                size: 2 + (i % 4),
                opacity: 0.35 + (i % 5) * 0.1,
            })),
        [count],
    )

    return (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
            {flakes.map((flake) => (
                <span
                    key={flake.id}
                    className="absolute top-[-10px] rounded-full bg-snow motion-safe:animate-[snowfall_linear_infinite]"
                    style={{
                        left: flake.left,
                        width: flake.size,
                        height: flake.size,
                        opacity: flake.opacity,
                        animationDelay: flake.delay,
                        animationDuration: flake.duration,
                    }}
                />
            ))}
            <style>{`
                @keyframes snowfall {
                    0% { transform: translate3d(0, -10vh, 0); }
                    100% { transform: translate3d(12px, 110vh, 0); }
                }
                @media (prefers-reduced-motion: reduce) {
                    .motion-safe\\:animate-\\[snowfall_linear_infinite\\] {
                        animation: none !important;
                        opacity: 0.2;
                    }
                }
            `}</style>
        </div>
    )
}
