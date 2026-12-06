import type { CategoryResult, DishResult } from './types'
import { assignRanks } from './scoring'

export type GalaBeat =
    | { type: 'intro' }
    | { type: 'category-intro'; category: CategoryResult }
    | {
          type: 'place'
          category: CategoryResult
          place: 3 | 2 | 1
          dishes: DishResult[]
      }
    | { type: 'category-table'; category: CategoryResult }
    | { type: 'finale' }

/** One podium (3r → 2n → 1r) per category. Skips empty places; shows all tied dishes together. */
export function buildGalaBeats(categories: CategoryResult[]): GalaBeat[] {
    const beats: GalaBeat[] = [{ type: 'intro' }]
    const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order)

    for (const category of sorted) {
        const ranked = assignRanks(category.dishes)
        const cat = { ...category, dishes: ranked }
        beats.push({ type: 'category-intro', category: cat })

        for (const place of [3, 2, 1] as const) {
            const dishes = ranked.filter((d) => d.rank === place)
            if (dishes.length === 0) continue
            beats.push({
                type: 'place',
                category: cat,
                place,
                dishes,
            })
        }

        beats.push({ type: 'category-table', category: cat })
    }

    beats.push({ type: 'finale' })
    return beats
}

export function playSoftChime() {
    try {
        const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const ctx = new Ctx()
        const notes = [523.25, 659.25, 783.99]
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'triangle'
            osc.frequency.value = freq
            gain.gain.value = 0.0001
            osc.connect(gain)
            gain.connect(ctx.destination)
            const t = ctx.currentTime + i * 0.18
            gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02)
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
            osc.start(t)
            osc.stop(t + 0.5)
        })
        window.setTimeout(() => void ctx.close(), 2000)
    } catch {
        // autoplay / unsupported — ignore
    }
}
