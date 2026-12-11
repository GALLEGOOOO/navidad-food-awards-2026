import type { ReactNode } from 'react'
import { DecorCorner } from '../christmas/DecorCorner'
import { Snowfall } from '../christmas/Snowfall'

export function AppShell({
    children,
    dense = false,
}: {
    children: ReactNode
    dense?: boolean
}) {
    return (
        <div className="relative min-h-dvh overflow-x-hidden paper-texture">
            <Snowfall count={dense ? 18 : 40} />
            <DecorCorner position="tl" />
            <DecorCorner position="tr" />
            <div
                className={`relative z-10 mx-auto w-full max-w-lg px-4 ${dense ? 'py-4' : 'py-6'} pb-10`}
                style={{
                    paddingLeft: 'max(1rem, env(safe-area-inset-left))',
                    paddingRight: 'max(1rem, env(safe-area-inset-right))',
                    paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
                    paddingTop: dense
                        ? 'max(1rem, env(safe-area-inset-top))'
                        : 'max(1.5rem, env(safe-area-inset-top))',
                }}
            >
                {children}
            </div>
        </div>
    )
}
