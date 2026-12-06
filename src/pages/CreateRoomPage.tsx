import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { createRoom, friendlyError, type ContestCategorySlug } from '../lib/api'
import { saveAdminToken, saveSession } from '../lib/storage'

const CATEGORY_OPTIONS: Array<{ slug: ContestCategorySlug; label: string; hint: string }> = [
    { slug: 'tapas', label: 'Tapes', hint: '4 plats · Originalitat, Presentació, Gust' },
    {
        slug: 'canelones',
        label: 'Canelons',
        hint: 'Gemma · Nuria/Adelaide/Carles · Eva/David/Erik',
    },
    {
        slug: 'postres',
        label: 'Postres',
        hint: 'Gemma · Nuria/Adelaide/Carles · Eva/David/Erik',
    },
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
            <Link to="/" className="text-sm text-gold/80 hover:text-gold">
                ← Tornar
            </Link>
            <h1 className="mt-4 font-display text-3xl text-cream">Crear sala</h1>
            <p className="mt-2 text-cream/75">
                Tria quins concursos vols fer. Cada categoria tindrà el seu propi podium (3r, 2n i
                1r).
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <label className="block">
                    <span className="mb-1 block text-sm text-gold/90">Nom de la competició</span>
                    <input
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                        className="min-h-12 w-full rounded-2xl border border-gold/25 bg-snow px-4 text-pine"
                        required
                        minLength={2}
                    />
                </label>
                <label className="block">
                    <span className="mb-1 block text-sm text-gold/90">El teu nom</span>
                    <input
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        className="min-h-12 w-full rounded-2xl border border-gold/25 bg-snow px-4 text-pine"
                        placeholder="Ex. Arnau"
                        required
                        minLength={2}
                    />
                </label>

                <fieldset className="rounded-3xl border border-gold/25 bg-fir/40 p-4">
                    <legend className="px-1 text-sm text-gold/90">Concursos d&apos;aquesta sala</legend>
                    <p className="mb-3 text-xs text-cream/65">
                        Pots marcar-ne un, dos o tres. No cal fer-los tots.
                    </p>
                    <div className="space-y-2">
                        {CATEGORY_OPTIONS.map((option) => {
                            const checked = categories.includes(option.slug)
                            return (
                                <label
                                    key={option.slug}
                                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-3 py-3 ${
                                        checked
                                            ? 'border-gold/50 bg-pine/60'
                                            : 'border-white/10 bg-pine/30'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        className="mt-1 h-5 w-5 accent-[#D4AF69]"
                                        checked={checked}
                                        onChange={() => toggleCategory(option.slug)}
                                    />
                                    <span>
                                        <span className="block font-display text-lg text-cream">
                                            {option.label}
                                        </span>
                                        <span className="block text-xs text-cream/65">{option.hint}</span>
                                    </span>
                                </label>
                            )
                        })}
                    </div>
                </fieldset>

                {error && (
                    <p className="rounded-xl bg-holly/20 px-3 py-2 text-sm text-cream">{error}</p>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Creant…' : 'Crear i entrar'}
                </Button>
            </form>
        </AppShell>
    )
}
