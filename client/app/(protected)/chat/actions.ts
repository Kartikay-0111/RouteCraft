'use server'

import { createSupabaseServerClient } from '@/lib/supabase/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getUser'
import { revalidatePath } from 'next/cache'

// ─── Types ───────────────────────────────────────────────────────────

export interface TripSummary {
    id: string
    title: string
    status: string
    start_date: string
    end_date: string
    role: 'planner' | 'member'
    member_count: number
}

export interface ChatMessage {
    id: string
    trip_id: string
    sender_id: string
    message: string
    created_at: string
    profiles: {
        id: string
        full_name: string | null
        email: string
        avatar_url: string | null
    } | null
}

export interface TripMemberFull {
    user_id: string
    role: 'planner' | 'member'
    status: string
    profiles: {
        id: string
        full_name: string | null
        email: string
        avatar_url: string | null
    } | null
}

export interface UserSearchResult {
    id: string
    full_name: string | null
    email: string
    avatar_url: string | null
}

export interface PendingInvite {
    trip_id: string
    trip_title: string
    trip_start_date: string
    trip_end_date: string
    invited_by_name: string | null
}

// ─── Fetch current user's trips with role ────────────────────────────

export async function getMyTrips(): Promise<TripSummary[]> {
    const user = await getCurrentUser()
    if (!user) return []

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
        .from('trip_members')
        .select(`
      role,
      trips (
        id,
        title,
        status,
        start_date,
        end_date,
        trip_members (user_id)
      )
    `)
        .eq('user_id', user.id)
        .eq('status', 'accepted')
        .order('joined_at', { ascending: false })

    if (error) return []

    return (data ?? [])
        .map((m: any) => ({
            id: m.trips?.id,
            title: m.trips?.title,
            status: m.trips?.status,
            start_date: m.trips?.start_date,
            end_date: m.trips?.end_date,
            role: m.role,
            member_count: m.trips?.trip_members?.length ?? 0,
        }))
        .filter((t: TripSummary) => t.id)
}

// ─── Fetch pending invites for the current user ───────────────────────

export async function getMyInvites(): Promise<PendingInvite[]> {
    const user = await getCurrentUser()
    if (!user) return []

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
        .from('trip_members')
        .select(`
      trip_id,
      trips (
        id,
        title,
        start_date,
        end_date
      )
    `)
        .eq('user_id', user.id)
        .eq('status', 'invited')

    if (error || !data) return []

    return (data as any[]).map((m) => ({
        trip_id: m.trip_id,
        trip_title: m.trips?.title ?? 'Unknown Trip',
        trip_start_date: m.trips?.start_date ?? '',
        trip_end_date: m.trips?.end_date ?? '',
        invited_by_name: null,
    }))
}

// ─── Accept a pending invite ──────────────────────────────────────────

export async function acceptInvite(tripId: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const adminSupabase = createSupabaseAdminClient()

    // Verify the invite exists and belongs to this user
    const { data: invite, error: fetchError } = await adminSupabase
        .from('trip_members')
        .select('status')
        .eq('trip_id', tripId)
        .eq('user_id', user.id)
        .single()

    if (fetchError || !invite || invite.status !== 'invited') {
        throw new Error('No pending invite found')
    }

    const { error } = await adminSupabase
        .from('trip_members')
        .update({ status: 'accepted' })
        .eq('trip_id', tripId)
        .eq('user_id', user.id)

    if (error) throw new Error('Failed to accept invite: ' + error.message)

    revalidatePath('/chat')
}

// ─── Decline a pending invite (deletes the row) ───────────────────────

export async function declineInvite(tripId: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const adminSupabase = createSupabaseAdminClient()

    const { error } = await adminSupabase
        .from('trip_members')
        .delete()
        .eq('trip_id', tripId)
        .eq('user_id', user.id)
        .eq('status', 'invited')

    if (error) throw new Error('Failed to decline invite: ' + error.message)

    revalidatePath('/chat')
}

// ─── Leave a trip (member only) ───────────────────────────────────────

export async function leaveTrip(tripId: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const supabase = await createSupabaseServerClient()

    // Ensure caller is not the planner
    const { data: membership, error: fetchError } = await supabase
        .from('trip_members')
        .select('role, status')
        .eq('trip_id', tripId)
        .eq('user_id', user.id)
        .single()

    if (fetchError || !membership) throw new Error('Not a member of this trip')
    if (membership.role === 'planner') throw new Error('Planners cannot leave their own trip')

    const adminSupabase = createSupabaseAdminClient()
    const { error } = await adminSupabase
        .from('trip_members')
        .update({ status: 'left' })
        .eq('trip_id', tripId)
        .eq('user_id', user.id)

    if (error) throw new Error('Failed to leave trip: ' + error.message)

    revalidatePath('/chat')
}

// ─── Remove a member (planner only) ──────────────────────────────────

export async function removeMember(tripId: string, userId: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const supabase = await createSupabaseServerClient()

    // Verify caller is the planner
    const { data: plannerCheck, error: plannerError } = await supabase
        .from('trip_members')
        .select('role')
        .eq('trip_id', tripId)
        .eq('user_id', user.id)
        .single()

    if (plannerError || !plannerCheck || plannerCheck.role !== 'planner') {
        throw new Error('Only planners can remove members')
    }
    if (userId === user.id) throw new Error('Planners cannot remove themselves')

    const adminSupabase = createSupabaseAdminClient()
    const { error } = await adminSupabase
        .from('trip_members')
        .delete()
        .eq('trip_id', tripId)
        .eq('user_id', userId)

    if (error) throw new Error('Failed to remove member: ' + error.message)

    revalidatePath('/chat')
}

// ─── Fetch messages for a trip ────────────────────────────────────────

export async function getTripMessages(tripId: string): Promise<ChatMessage[]> {
    const user = await getCurrentUser()
    if (!user) return []

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
        .from('trip_messages')
        .select(`
      id,
      trip_id,
      sender_id,
      message,
      created_at,
      profiles:sender_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
        .eq('trip_id', tripId)
        .order('created_at', { ascending: true })
        .limit(200)

    if (error || !data) return []
    return data as unknown as ChatMessage[]
}

// ─── Fetch accepted trip members with profiles ────────────────────────

export async function getTripMembers(tripId: string): Promise<TripMemberFull[]> {
    const user = await getCurrentUser()
    if (!user) return []

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
        .from('trip_members')
        .select(`
      user_id,
      role,
      status,
      profiles:user_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
        .eq('trip_id', tripId)
        .eq('status', 'accepted')

    if (error || !data) return []
    return data as unknown as TripMemberFull[]
}

// ─── Search users by email or name (for invite) ───────────────────────

export async function searchUsers(query: string): Promise<UserSearchResult[]> {
    const user = await getCurrentUser()
    if (!user || !query.trim()) return []

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url')
        .or(`email.ilike.%${query}%,full_name.ilike.%${query}%`)
        .neq('id', user.id)
        .limit(10)

    if (error || !data) return []
    return data as UserSearchResult[]
}

// ─── Invite a user to a trip (planner only) ───────────────────────────

export async function inviteMember(tripId: string, userId: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const supabase = await createSupabaseServerClient()

    // Verify planner role
    const { data: plannerCheck, error: plannerError } = await supabase
        .from('trip_members')
        .select('role')
        .eq('trip_id', tripId)
        .eq('user_id', user.id)
        .single()

    if (plannerError || !plannerCheck || plannerCheck.role !== 'planner') {
        throw new Error('Only planners can invite members')
    }

    // Use the admin client to bypass RLS for this privileged write.
    const adminSupabase = createSupabaseAdminClient()
    const { error } = await adminSupabase
        .from('trip_members')
        .upsert(
            {
                trip_id: tripId,
                user_id: userId,
                role: 'member',
                status: 'invited',
            },
            {
                onConflict: 'trip_id,user_id',
                ignoreDuplicates: false,
            }
        )

    if (error) {
        throw new Error('Failed to invite member: ' + error.message)
    }

    revalidatePath('/chat')
}

// ─── Send a chat message ──────────────────────────────────────────────

export async function sendChatMessage(tripId: string, message: string) {
    const user = await getCurrentUser()
    if (!user) throw new Error('Unauthorized')

    const supabase = await createSupabaseServerClient()

    const { error } = await supabase.from('trip_messages').insert({
        trip_id: tripId,
        sender_id: user.id,
        message: message.trim(),
    })

    if (error) throw new Error('Failed to send message: ' + error.message)
}
