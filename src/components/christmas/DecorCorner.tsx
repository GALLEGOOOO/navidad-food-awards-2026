export function DecorCorner({ position = 'tl' }: { position?: 'tl' | 'tr' | 'bl' | 'br' }) {
    const map = {
        tl: 'top-2 left-2',
        tr: 'top-2 right-2 scale-x-[-1]',
        bl: 'bottom-2 left-2 scale-y-[-1]',
        br: 'bottom-2 right-2 scale-[-1]',
    }

    return (
        <svg
            className={`pointer-events-none absolute h-14 w-14 text-gold/70 ${map[position]}`}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden
        >
            <path
                d="M8 12c8 2 14 8 16 16-6-2-12-2-18 2 4-8 4-14 2-18Z"
                fill="currentColor"
                opacity="0.85"
            />
            <circle cx="18" cy="20" r="3" fill="#A52A32" />
            <circle cx="12" cy="26" r="2.5" fill="#A52A32" />
            <path d="M28 8l2.2 4.8L35 15l-4.8 2.2L28 22l-2.2-4.8L21 15l4.8-2.2L28 8Z" fill="#D4AF69" />
        </svg>
    )
}
