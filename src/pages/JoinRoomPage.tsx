import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { friendlyError, getRoomBundle, joinRoom, reconnectParticipant } from '../lib/api'
import { getSession, saveAdminToken, saveSession } from '../lib/storage'

export function JoinRoomPage() {
    const { slug = '' } = useParams()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [roomTitle, setRoomTitle] = useState('')
    const [loading, setLoading] = useState(false)
    const [checking, setChecking] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        async function boot() {
            try {
                const existing = getSession(slug)
                if (existing?.session_token) {
                    const re = await reconnectParticipant(existing.session_token)
                    if (cancelled) return
                    saveSession(slug, {
                        session_token: re.participant.session_token,
                        participant_id: re.participant.id,
                        name: re.participant.name,
                        is_admin: re.participant.is_admin,
                    })
                    if (re.admin_token) saveAdminToken(slug, re.admin_token)
                    if (re.room.status === 'gala') navigate(`/sala/${slug}/gala`, { replace: true })
                    else if (re.room.status === 'voting') {
                        navigate(
                            re.participant.voting_completed
                                ? `/sala/${slug}/lobby`
                                : `/sala/${slug}/votar`,
                            { replace: true },
                        )
                    } else if (re.room.status === 'finished') {
                        navigate(`/sala/${slug}/resultados`, { replace: true })
                    } else {
                        navigate(`/sala/${slug}/lobby`, { replace: true })
                    }
                    return
                }
                const bundle = await getRoomBundle(slug)
                if (!cancelled) setRoomTitle(bundle.room.name)
            } catch (err) {
                if (!cancelled) setError(friendlyError(err))
            } finally {
                if (!cancelled) setChecking(false)
            }
        }
        void boot()
        return () => {
            cancelled = true
        }
    }, [slug, navigate])

    async function onSubmit(event: FormEvent) {
        event.preventDefault()
        setLoading(true)
        setError(null)
        try {
            const result = await joinRoom(slug, name)
            saveSession(slug, {
                session_token: result.participant.session_token,
                participant_id: result.participant.id,
                name: result.participant.name,
                is_admin: false,
            })
            navigate(`/sala/${slug}/lobby`)
        } catch (err) {
            setError(friendlyError(err))
        } finally {
            setLoading(false)
        }
    }

    if (checking) {
        return (
            <AppShell>
                <p className="text-center text-cream/80">Preparant el teu lloc a la taula…</p>
            </AppShell>
        )
    }

    return (
        <AppShell>
            <Link to="/" className="text-sm tracking-wide text-copper hover:text-gold">
                ← Inici
            </Link>
            <h1 className="brand-title mt-4 text-3xl">
                {roomTitle || 'Entrar a la sala'}
            </h1>
            <p className="mt-2 text-sm text-cream/70">Només cal el teu nom. Sense comptes ni contrasenyes.</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <label className="block">
                    <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-copper">
                        El teu nom
                    </span>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="cream-pill"
                        placeholder="Com et diem a la taula"
                        required
                        minLength={2}
                        autoFocus
                    />
                </label>
                {error && (
                    <p className="rounded-xl bg-holly/20 px-3 py-2 text-sm text-cream">{error}</p>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Entrant…' : 'Entrar a la sala'}
                </Button>
            </form>
        </AppShell>
    )
}
