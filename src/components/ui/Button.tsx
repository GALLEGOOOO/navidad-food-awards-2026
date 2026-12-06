import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const styles: Record<Variant, string> = {
    primary:
        'bg-holly text-snow shadow-lg shadow-black/20 hover:brightness-110 active:scale-[0.98]',
    secondary:
        'bg-cream text-pine hover:bg-snow active:scale-[0.98]',
    ghost:
        'bg-white/5 text-cream border border-gold/30 hover:bg-white/10',
    danger:
        'bg-holly/20 text-cream border border-holly/50 hover:bg-holly/30',
}

export function Button({
    children,
    variant = 'primary',
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode
    variant?: Variant
}) {
    return (
        <button
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}
