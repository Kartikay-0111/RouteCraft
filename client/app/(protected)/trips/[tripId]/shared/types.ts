export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url?: string | null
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
}

export interface ItineraryDay {
  id: string
  stop_id: string
  day_number: number
  date: string
  activities?: Activity[]
}

export interface Accommodation {
  id: string
  stop_id: string
  name: string
  check_in: string
  check_out: string
  room_type?: string | null
  cost_per_night: number
  total_cost: number
  rating?: number | null
}

export interface TravelSegment {
  id: string
  from_stop_id: string
  to_stop_id: string
  type: string
  departure_time: string
  arrival_time: string
  cost: number
  duration_minutes: number
  provider?: string
}

export interface PlanStop {
  id: string
  city_name: string
  arrival_date: string
  departure_date: string
  stop_order: number
  accommodations?: Accommodation[]
  itinerary_days?: ItineraryDay[]
}

export interface Plan {
  id: string
  total_estimated_cost: number
  total_travel_time_minutes: number
  is_finalized: boolean
  plan_stops?: PlanStop[]
  travel_segments?: TravelSegment[]
}

export interface TripMember {
  user_id: string
  role: string
  status?: string
  profiles?: Profile
}

export interface TripMessage {
  id: string
  sender_id: string
  message: string
  created_at: string
  profiles?: Profile
}

export interface ActivityProposal {
  id: string
  trip_id: string
  proposed_by: string
  proposal_type: string
  activity_payload: any
  activity_title?: string | null
  activity_type?: string | null
  target_stop_order?: number | null
  target_day_number?: number | null
  status: string
  created_at: string
  reviewed_by?: string | null
  reviewed_at?: string | null
  profiles?: Profile
}

export interface TripData {
  id: string
  title: string
  start_date: string
  end_date: string
  status: string
  trip_members: TripMember[]
  plans: Plan[]
  trip_messages: TripMessage[]
  activity_proposals: ActivityProposal[]
}

export interface CurrentUser {
  id: string
  email: string
  full_name: string
}

export function getInitials(name: string | null | undefined, email: string) {
  if (name) return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  return email[0]?.toUpperCase() ?? '?'
}

export function getProfileMap(members: TripMember[]): Record<string, Profile> {
  const map: Record<string, Profile> = {}
  members.forEach(member => {
    if (member.profiles) map[member.user_id] = member.profiles
  })
  return map
}
