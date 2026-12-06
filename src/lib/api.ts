import { supabase } from './supabase'
import type {
    GalaSyncState,
    ParticipantSession,
    ResultsPayload,
    RoomBundle,
    RoomPublic,
    VoteValue,
} from './types'

function rpcError(error: { message: string } | null): never {
    const message = error?.message ?? 'ERROR_DESCONOCIDO'
    throw new Error(message)
}

export type ContestCategorySlug = 'tapas' | 'canelones' | 'postres'

export async function createRoom(
    name: string,
    adminName: string,
    categories: ContestCategorySlug[] = ['tapas', 'canelones', 'postres'],
) {
    const { data, error } = await supabase.rpc('create_room', {
        p_name: name,
        p_admin_name: adminName,
        p_categories: categories,
    })
    if (error) rpcError(error)
    return data as {
        room: RoomPublic
        admin_token: string
        participant: ParticipantSession
    }
}

export async function joinRoom(slug: string, name: string) {
    const { data, error } = await supabase.rpc('join_room', {
        p_slug: slug,
        p_name: name,
    })
    if (error) rpcError(error)
    return data as {
        room: RoomPublic
        participant: ParticipantSession
    }
}

export async function reconnectParticipant(sessionToken: string) {
    const { data, error } = await supabase.rpc('reconnect_participant', {
        p_session_token: sessionToken,
    })
    if (error) rpcError(error)
    return data as {
        room: RoomPublic
        admin_token: string | null
        participant: ParticipantSession
    }
}

export async function heartbeat(sessionToken: string) {
    await supabase.rpc('heartbeat_participant', { p_session_token: sessionToken })
}

export async function getRoomBundle(slug: string, sessionToken?: string | null) {
    const { data, error } = await supabase.rpc('get_room_bundle', {
        p_slug: slug,
        p_session_token: sessionToken ?? null,
    })
    if (error) rpcError(error)
    return data as RoomBundle
}

export async function getMyVotes(sessionToken: string) {
    const { data, error } = await supabase.rpc('get_my_votes', {
        p_session_token: sessionToken,
    })
    if (error) rpcError(error)
    return (data ?? []) as VoteValue[]
}

export async function upsertVote(
    sessionToken: string,
    dishId: string,
    criterionId: string,
    score: number,
) {
    const { error } = await supabase.rpc('upsert_vote', {
        p_session_token: sessionToken,
        p_dish_id: dishId,
        p_criterion_id: criterionId,
        p_score: score,
    })
    if (error) rpcError(error)
}

export async function setProgress(sessionToken: string, dishIndex: number) {
    await supabase.rpc('set_participant_progress', {
        p_session_token: sessionToken,
        p_current_dish_index: dishIndex,
    })
}

export async function completeVoting(sessionToken: string) {
    const { data, error } = await supabase.rpc('complete_voting', {
        p_session_token: sessionToken,
    })
    if (error) rpcError(error)
    return data as { participant: { id: string; voting_completed: boolean } }
}

export async function adminStartCompetition(adminToken: string) {
    const { data, error } = await supabase.rpc('admin_start_competition', {
        p_admin_token: adminToken,
    })
    if (error) rpcError(error)
    return data
}

export async function adminAdvanceCategory(adminToken: string) {
    const { data, error } = await supabase.rpc('admin_advance_category', {
        p_admin_token: adminToken,
    })
    if (error) rpcError(error)
    return data
}

export async function syncGalaReady(sessionToken: string) {
    const { data, error } = await supabase.rpc('sync_gala_ready', {
        p_session_token: sessionToken,
    })
    if (error) rpcError(error)
    return data as GalaSyncState
}

export async function advanceGalaAuto(sessionToken: string) {
    const { data, error } = await supabase.rpc('advance_gala_auto', {
        p_session_token: sessionToken,
    })
    if (error) rpcError(error)
    return data as { gala_step: number; advanced: boolean }
}

export async function adminStartGala(adminToken: string, force = false) {
    const { data, error } = await supabase.rpc('admin_start_gala', {
        p_admin_token: adminToken,
        p_force: force,
    })
    if (error) rpcError(error)
    return data
}

export async function adminSetGalaStep(adminToken: string, step: number) {
    const { data, error } = await supabase.rpc('admin_set_gala_step', {
        p_admin_token: adminToken,
        p_step: step,
    })
    if (error) rpcError(error)
    return data
}

export async function adminToggleReveal(adminToken: string, reveal: boolean) {
    const { data, error } = await supabase.rpc('admin_toggle_reveal', {
        p_admin_token: adminToken,
        p_reveal: reveal,
    })
    if (error) rpcError(error)
    return data
}

export async function adminFinishRoom(adminToken: string) {
    const { data, error } = await supabase.rpc('admin_finish_room', {
        p_admin_token: adminToken,
    })
    if (error) rpcError(error)
    return data
}

export async function adminResetRoom(
    adminToken: string,
    categories?: ContestCategorySlug[],
) {
    const { data, error } = await supabase.rpc('admin_reset_room', {
        p_admin_token: adminToken,
        p_categories: categories ?? null,
    })
    if (error) rpcError(error)
    return data
}

export async function getResults(slug: string, sessionToken?: string | null) {
    const { data, error } = await supabase.rpc('get_results', {
        p_slug: slug,
        p_session_token: sessionToken ?? null,
    })
    if (error) rpcError(error)
    return data as ResultsPayload
}

export function friendlyError(error: unknown): string {
    const raw = error instanceof Error ? error.message : String(error)
    if (raw.includes('ROOM_NOT_FOUND')) return 'Aquesta sala no existeix o l\'enllaç ja no és vàlid.'
    if (raw.includes('ROOM_FINISHED')) return 'Aquesta competició ja ha finalitzat.'
    if (raw.includes('NAME_TAKEN')) return 'Aquest nom ja és a la sala. Prova\'n un altre.'
    if (raw.includes('INVALID_NAME') || raw.includes('INVALID_ADMIN_NAME')) {
        return 'El nom ha de tenir almenys 2 caràcters.'
    }
    if (raw.includes('INVALID_ROOM_NAME')) return 'Posa un nom de competició una mica més llarg.'
    if (raw.includes('NO_CATEGORIES')) return 'Tria almenys una categoria: Tapes, Canelons o Postres.'
    if (raw.includes('SESSION_NOT_FOUND')) return 'La teva sessió ha caducat. Entra de nou amb el teu nom.'
    if (raw.includes('VOTING_NOT_OPEN')) return 'Les votacions encara no són obertes.'
    if (raw.includes('CATEGORY_LOCKED')) return 'Aquesta categoria encara no està desbloquejada.'
    if (raw.includes('INCOMPLETE_VOTES')) return 'Encara falten criteris per valorar.'
    if (raw.includes('VOTING_ALREADY_COMPLETED')) return 'Ja has lliurat els teus vots.'
    if (raw.includes('UNAUTHORIZED')) return 'No tens permisos d\'amfitrió.'
    if (raw.includes('VOTES_PENDING')) {
        const match = raw.match(/VOTES_PENDING:(\d+)/)
        const n = match?.[1] ?? '?'
        return `Encara hi ha ${n} persona(es) sense acabar de votar.`
    }
    if (raw.includes('NO_MORE_CATEGORIES')) return 'Ja ets a l\'última categoria.'
    if (raw.includes('INVALID_STATE')) return 'Aquesta acció no encaixa amb l\'estat actual de la sala.'
    return 'Hi ha hagut un error. Torna-ho a provar.'
}
