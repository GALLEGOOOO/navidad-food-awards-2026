import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'
import { createRoom, friendlyError } from '../lib/api'
import { saveAdminToken, saveSession } from '../lib/storage'

export function CreateRoomPage() {
    const navigate = useNavigate()
    const [roomName, setRoomName] = useState('Nadal Food Awards 2026')
    const [adminName, setAdminName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function onSubmit(event: FormEvent) {
        event.preventDefault()
        setLoading(true)
        setError(null)
        try {
            const result = await createRoom(roomName, adminName)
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
                Tu seràs l&apos;amfitrió i també podràs votar com la resta.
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
                        autoFocus
                    />
                </label>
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
