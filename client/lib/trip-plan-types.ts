// ─── Generated Trip Plan Response Shape ──────────────────────────────

export interface GeneratedProfile {
    id: string
    email: string
    full_name: string
}

export interface GeneratedTrip {
    id: string
    title: string
    start_date: string
    end_date: string
    status: string
    created_by: string
}

export interface GeneratedTripMember {
    trip_id: string
    user_id: string
    role: "planner" | "member"
    status: string
}

export interface GeneratedPlan {
    id: string
    trip_id: string
    total_estimated_cost: number
    total_travel_time_minutes: number
    is_finalized: boolean
}

export interface GeneratedPlanStop {
    id: string
    plan_id: string
    city_name: string
    arrival_date: string
    departure_date: string
    stop_order: number
}

export interface GeneratedTravelSegment {
    plan_id: string
    from_stop_id: string
    to_stop_id: string
    type: string
    departure_time: string
    arrival_time: string
    cost: number
    duration_minutes: number
}

export interface GeneratedAccommodation {
    stop_id: string
    name: string
    check_in: string
    check_out: string
    room_type: string
    cost_per_night: number
    total_cost: number
    rating: number
}

export interface GeneratedItineraryDay {
    id: string
    stop_id: string
    day_number: number
    date: string
}

export interface GeneratedActivity {
    itinerary_day_id: string
    name: string
    type: string
    category: string
    start_time: string
    end_time: string
    estimated_cost: number
    estimated_duration_minutes: number
}

export interface GeneratedTripPlan {
    profiles: GeneratedProfile[]
    trip: GeneratedTrip
    trip_members: GeneratedTripMember[]
    plan: GeneratedPlan
    plan_stops: GeneratedPlanStop[]
    travel_segments: GeneratedTravelSegment[]
    accommodations: GeneratedAccommodation[]
    itinerary_days: GeneratedItineraryDay[]
    activities: GeneratedActivity[]
}
