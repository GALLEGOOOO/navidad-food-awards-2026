import type { DishResult } from './types'

/** Competition ranking: ties share place; next place skips. */
export function assignRanks(dishes: DishResult[]): DishResult[] {
    const sorted = [...dishes].sort((a, b) => {
        if (b.overall_average !== a.overall_average) {
            return b.overall_average - a.overall_average
        }
        if (b.vote_count !== a.vote_count) {
            return b.vote_count - a.vote_count
        }
        return a.sort_order - b.sort_order
    })

    let lastAvg: number | null = null
    let lastRank = 0
    let index = 0

    return sorted.map((dish) => {
        index += 1
        if (lastAvg === null || dish.overall_average !== lastAvg) {
            lastRank = index
            lastAvg = dish.overall_average
        }
        const tied = sorted.filter((d) => d.overall_average === dish.overall_average).length > 1
        return { ...dish, rank: lastRank, tied }
    })
}

export function formatScore(value: number): string {
    return value.toLocaleString('ca-ES', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
    })
}

export function formatPlace(rank: number | undefined): string {
    if (!rank) return '—'
    if (rank === 1) return '1r'
    if (rank === 2) return '2n'
    if (rank === 3) return '3r'
    return `${rank}è`
}

export const HALF_STAR_VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const
