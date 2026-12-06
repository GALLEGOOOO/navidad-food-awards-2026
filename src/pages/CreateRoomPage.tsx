import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { VillageHero } from '../components/christmas/VillageHero'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { createRoom, friendlyError, type ContestCategorySlug } from '../lib/api'
import { saveAdminToken, saveSession } from '../lib/storage'

const CATEGORY_OPTIONS: Array<{
    slug: ContestCategorySlug
    label: string
    hint: string
    emoji: string
}> = [
    { slug: 'tapas', label: 'Tapes', hint: '4 plats', emoji: '🧀' },
    { slug: 'canelones', label: 'Canelons', hint: '3 plats', emoji: '🍝' },
    { slug: 'postres', label: 'Postres', hint: '3 plats', emoji: '🍮' },
]

export function CreateRoomPage() {
    const navigate = useNavigate()
    const [roomName, setRoomName] = useState('Nadal Food Awards 2026')
    const [adminName, setAdminName] = useState('')
    const [categories, setCategories] = useState<ContestCategorySlug[]>([
        'tapas',
        'canelones',
        'postres',
    ])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    function toggleCategory(slug: ContestCategorySlug) {
        setCategories((current) => {
            if (current.includes(slug)) {
                if (current.length === 1) return current
                return current.filter((item) => item !== slug)
            }
            return [...current, slug]
        })
    }

    async function onSubmit(event: FormEvent) {
        event.preventDefault()
        if (categories.length === 0) {
            setError('Tria almenys una categoria.')
            return
        }
        setLoading(true)
        setError(null)
        try {
            const ordered = CATEGORY_OPTIONS.map((o) => o.slug).filter((s) =>
                categories.includes(s),
            )
            const result = await createRoom(roomName, adminName, ordered)
            saveSession(result.room.slug, {
                session_token: result.participant.session_token,
                participant_id: result.participant.id,
                name: result.participant.name,
                is_admin: true,
            })
            saveAdminToken(result.room.slug, result.admin_token)
            navigate(`/sala/${result.room.slug}/lobby`)
        } catch (err) {
            setError(friendlyError(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <AppShell>
            <Link to="/" className="text-sm tracking-wide text-copper hover:text-gold">
                ← Tornar
            </Link>
            <h1 className="brand-title mt-3 text-3xl">Crear sala</h1>
            <p className="mt-2 text-sm text-cream/70">
                Tria quins concursos vols. Cada un tindrà el seu podium.
            </p>

            <div className="mt-4">
                <VillageHero compact />
            </div>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
                <label className="block">
                    <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-copper">
                        Nom de la competició
                    </span>
                    <input
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                        className="cream-pill"
                        required
                        minLength={2}
                    />
                </label>
                <label className="block">
                    <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-copper">
                        El teu nom
                    </span>
                    <input
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        className="cream-pill"
                        placeholder="Ex. Arnau"
                        required
                        minLength={2}
                    />
                </label>

                <fieldset className="soft-panel rounded-[1.75rem] p-4">
                    <legend className="px-1 text-xs uppercase tracking-[0.2em] text-copper">
                        Concursos
                    </legend>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                        {CATEGORY_OPTIONS.map((option) => {
                            const checked = categories.includes(option.slug)
                            return (
                                <button
                                    key={option.slug}
                                    type="button"
                                    onClick={() => toggleCategory(option.slug)}
                                    className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition ${
                                        checked
                                            ? 'border-copper/60 bg-pine/70 shadow-[0_8px_20px_rgba(0,0,0,0.2)]'
                                            : 'border-white/10 bg-deep/30 opacity-70'
                                    }`}
                                >
                                    <span className="icon-medal text-xl">{option.emoji}</span>
                                    <span className="font-display text-sm text-cream">{option.label}</span>
                                    <span className="text-[10px] text-cream/55">{option.hint}</span>
                                </button>
                            )
                        })}
                    </div>
                </fieldset>

                {error && (
                    <p className="rounded-2xl bg-holly/20 px-3 py-2 text-sm text-cream">{error}</p>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Creant…' : 'Crear i entrar'}
                </Button>
            </form>
        </AppShell>
    )
}
