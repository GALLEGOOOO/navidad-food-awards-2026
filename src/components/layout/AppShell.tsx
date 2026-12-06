import type { ReactNode } from 'react'
import { Snowfall } from '../christmas/Snowfall'

export function AppShell({
    children,
    dense = false,
    wide = false,
}: {
    children: ReactNode
    dense?: boolean
    wide?: boolean
}) {
    return (
        <div className="relative min-h-dvh overflow-x-hidden">
            <Snowfall count={dense ? 14 : 28} />
            <div
                className={`relative z-10 mx-auto w-full ${wide ? 'max-w-xl' : 'max-w-lg'} px-4 ${
                    dense ? 'py-4' : 'py-5'
                } pb-12`}
            >
                {children}
            </div>
        </div>
    )
}
