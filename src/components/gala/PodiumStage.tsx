import { motion } from 'framer-motion'
import { dishesForPlace } from '../../lib/gala'
import { formatScore } from '../../lib/scoring'
import type { DishResult } from '../../lib/types'

function Slot({
    place,
    dishes,
    heightClass,
    accentClass,
    visible,
}: {
    place: 1 | 2 | 3
    dishes: DishResult[]
    heightClass: string
    accentClass: string
    visible: boolean
}) {
    const label = place === 1 ? '1r' : place === 2 ? '2n' : '3r'

    return (
        <div className="flex min-w-0 flex-1 flex-col items-center justify-end">
            {visible && dishes.length > 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 48, scale: 0.88 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 14 }}
                    className="mb-3 w-full px-1 text-center"
                >
                    {dishes.map((dish) => (
                        <div key={dish.id} className="mb-2">
                            <p
                                className={`break-words font-display leading-tight hyphens-auto ${
                                    place === 1
                                        ? 'text-sm text-gold sm:text-xl'
                                        : 'text-xs text-cream sm:text-base'
                                }`}
                            >
                                {dish.label}
                            </p>
                            <p className="text-xs text-cream/75 sm:text-sm">
                                {formatScore(dish.overall_average)}
                                {dish.tied ? ' · empat' : ''}
                            </p>
                        </div>
                    ))}
                </motion.div>
            ) : (
                <div className="mb-3 h-16" />
            )}
            <div
                className={`flex w-full flex-col items-center justify-start rounded-t-2xl border border-gold/30 ${accentClass} ${heightClass} pt-3 transition-opacity ${
                    visible ? 'opacity-100' : 'opacity-30'
                }`}
            >
                <span className="font-display text-2xl text-cream">{label}</span>
            </div>
        </div>
    )
}

/** Kahoot podium: 3r esquerra, 1r centre alt, 2n dreta. Revelació progressiva. */
export function PodiumStage({
    ranked,
    revealedUpTo,
}: {
    ranked: DishResult[]
    revealedUpTo: 3 | 2 | 1
}) {
    const show3 = revealedUpTo === 3 || revealedUpTo === 2 || revealedUpTo === 1
    const show2 = revealedUpTo === 2 || revealedUpTo === 1
    const show1 = revealedUpTo === 1

    return (
        <div className="mx-auto flex w-full max-w-lg items-end gap-2 px-1 pt-2">
            <Slot
                place={3}
                dishes={dishesForPlace(ranked, 3)}
                visible={show3}
                heightClass="h-24"
                accentClass="bg-warm/55"
            />
            <Slot
                place={1}
                dishes={dishesForPlace(ranked, 1)}
                visible={show1}
                heightClass="h-44"
                accentClass="bg-gradient-to-b from-gold/55 to-fir/70"
            />
            <Slot
                place={2}
                dishes={dishesForPlace(ranked, 2)}
                visible={show2}
                heightClass="h-32"
                accentClass="bg-cream/25"
            />
        </div>
    )
}
