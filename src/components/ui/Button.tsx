import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const styles: Record<Variant, string> = {
    primary:
        'bg-coral text-snow shadow-[0_12px_28px_rgba(196,120,90,0.35)] hover:brightness-110 active:scale-[0.98]',
    secondary:
        'bg-snow text-pine shadow-[0_8px_22px_rgba(0,0,0,0.14)] hover:bg-cream active:scale-[0.98]',
    ghost:
        'bg-white/5 text-cream border border-copper/35 hover:bg-white/10',
    danger:
        'bg-holly/25 text-cream border border-holly/45 hover:bg-holly/35',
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
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}
