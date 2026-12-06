import { assignRanks } from './scoring'

const base = {
    id: '1',
    label: 'A',
    name: 'A',
    sort_order: 1,
    vote_count: 2,
    overall_average: 4,
    criteria_averages: [],
}

const ranks = assignRanks([
    { ...base, id: 'a', label: 'A', overall_average: 4.5, sort_order: 1 },
    { ...base, id: 'b', label: 'B', overall_average: 4.5, sort_order: 2 },
    { ...base, id: 'c', label: 'C', overall_average: 4.0, sort_order: 3 },
])

if (ranks[0].rank !== 1 || ranks[1].rank !== 1 || ranks[2].rank !== 3) {
    throw new Error(`Ranking incorrecto: ${JSON.stringify(ranks.map((r) => r.rank))}`)
}
if (!ranks[0].tied || !ranks[1].tied || ranks[2].tied) {
    throw new Error('Empates mal marcados')
}

console.log('scoring.test.ts OK')
