// ─── Database Model Types ────────────────────────────────────────────

export interface Profile {
    id: string
    email: string
    full_name: string
    avatar_url?: string | null
    bio?: string | null
    dob?: string | null
    created_at: string
}

export interface Trip {
    id: string
    title: string
    start_date: string
    end_date: string
    status: "planning" | "confirmed" | "ongoing" | "completed" | "cancelled"
    created_by: string
    created_at: string
    updated_at: string
}

export interface TripMember {
    id: string
    trip_id: string
    user_id: string
    role: "planner" | "member"
    status: "pending" | "accepted" | "declined"
    joined_at: string
    profiles?: Profile
}

export interface Plan {
    id: string
    trip_id: string
    total_estimated_cost: number
    total_travel_time_minutes: number
    is_finalized: boolean
    approved_at?: string | null
    created_at: string
    updated_at: string
    plan_stops?: PlanStop[]
}

export interface PlanStop {
    id: string
    plan_id: string
    city_name: string
    arrival_date: string
    departure_date: string
    stop_order: number
    created_at: string
    accommodations?: Accommodation[]
    itinerary_days?: ItineraryDay[]
    travel_segments_from?: TravelSegment[]
    travel_segments_to?: TravelSegment[]
}

export interface TravelSegment {
    id: string
    plan_id: string
    from_stop_id: string
    to_stop_id: string
    type: "flight" | "train" | "bus" | "car" | "ferry" | "other"
    departure_time: string
    arrival_time: string
    provider?: string | null
    booking_reference?: string | null
    cost: number
    duration_minutes: number
    metadata?: Record<string, unknown> | null
    created_at: string
}

export interface Accommodation {
    id: string
    stop_id: string
    name: string
    location?: string | null
    check_in: string
    check_out: string
    room_type?: string | null
    cost_per_night: number
    total_cost: number
    booking_reference?: string | null
    rating?: number | null
    metadata?: Record<string, unknown> | null
    created_at: string
}

export interface ItineraryDay {
    id: string
    stop_id: string
    day_number: number
    date: string
    activities?: Activity[]
}

export interface Activity {
    id: string
    itinerary_day_id: string
    name: string
    type: string
    category: string
    location?: string | null
    start_time?: string | null
    end_time?: string | null
    estimated_cost: number
    estimated_duration_minutes: number
    notes?: string | null
    created_by?: string | null
    created_at: string
    updated_at: string
}

export interface ActivityProposal {
    id: string
    trip_id: string
    proposed_by: string
    proposal_type: "add" | "update_time" | "remove" | "replace"
    activity_payload: Record<string, unknown>
    target_stop_order?: number | null
    target_day_number?: number | null
    status: "pending" | "approved" | "rejected"
    reviewed_by?: string | null
    reviewed_at?: string | null
    created_at: string
    profiles?: Profile
}

export interface TripMessage {
    id: string
    trip_id: string
    sender_id: string
    message: string
    related_proposal_id?: string | null
    created_at: string
    profiles?: Profile
}

// ─── Composite Workspace Type ────────────────────────────────────────

export interface TripWorkspaceData extends Trip {
    trip_members: TripMember[]
    plans: Plan[]
    trip_messages: TripMessage[]
    activity_proposals: ActivityProposal[]
}
