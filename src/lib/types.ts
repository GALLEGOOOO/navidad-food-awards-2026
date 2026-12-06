export type RoomStatus = 'lobby' | 'voting' | 'gala' | 'finished'

export interface RoomPublic {
    id: string
    slug: string
    name: string
    status: RoomStatus
    current_category_order: number
    gala_step: number
    gala_countdown_ends_at?: string | null
    gala_step_at?: string | null
    reveal_voter_details: boolean
    created_at: string
}

export interface GalaSyncState {
    phase: 'waiting' | 'countdown' | 'gala' | 'finished'
    completed: number
    total: number
    ends_at?: string | null
    room?: RoomPublic
}

export interface Criterion {
    id: string
    name: string
    sort_order: number
}

export interface Dish {
    id: string
    label: string
    name: string
    sort_order: number
}

export interface Category {
    id: string
    slug: string
    name: string
    sort_order: number
    criteria: Criterion[]
    dishes: Dish[]
}

export interface ParticipantPublic {
    id: string
    name: string
    is_admin: boolean
    is_connected: boolean
    voting_completed: boolean
    last_seen_at?: string
}

export interface ParticipantSession {
    id: string
    name: string
    session_token: string
    is_admin: boolean
    voting_completed: boolean
    current_dish_index: number
}

export interface RoomBundle {
    room: RoomPublic
    categories: Category[]
    participants: ParticipantPublic[]
}

export interface VoteValue {
    dish_id: string
    criterion_id: string
    score: number
}

export interface CriterionAverage {
    criterion_id: string
    name: string
    average: number
    votes: Array<{ participant_name: string; score: number }>
}

export interface DishResult {
    id: string
    label: string
    name: string
    sort_order: number
    vote_count: number
    overall_average: number
    criteria_averages: CriterionAverage[]
    rank?: number
    tied?: boolean
}

export interface CategoryResult {
    id: string
    slug: string
    name: string
    sort_order: number
    dishes: DishResult[]
}

export interface ResultsPayload {
    room_status: RoomStatus
    reveal_voter_details: boolean
    categories: CategoryResult[]
}

export interface LocalSession {
    session_token: string
    participant_id: string
    name: string
    is_admin: boolean
}
