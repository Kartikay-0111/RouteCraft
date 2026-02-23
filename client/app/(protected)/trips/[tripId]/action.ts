'use server'

import { createSupabaseServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/getUser"

// ─── Send Chat Message ───────────────────────────────────────────────

export async function sendMessage(tripId: string, message: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  const { error } = await supabase
    .from('trip_messages')
    .insert({
      trip_id: tripId,
      sender_id: user.id,
      message: message
    })

  if (error) throw new Error("Failed to send message")
}

// ─── Submit Proposal (Raise Query) ───────────────────────────────────

export async function submitProposal(
  tripId: string,
  proposalType: string,
  activityPayload: Record<string, unknown>,
  targetStopOrder?: number,
  targetDayNumber?: number
) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  const { error } = await supabase
    .from('activity_proposals')
    .insert({
      trip_id: tripId,
      proposed_by: user.id,
      proposal_type: proposalType,
      activity_payload: activityPayload,
      target_stop_order: targetStopOrder ?? null,
      target_day_number: targetDayNumber ?? null,
      status: 'pending'
    })

  if (error) throw new Error("Failed to submit proposal")
}

// ─── Approve Proposal ────────────────────────────────────────────────

export async function approveProposal(proposalId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  // Verify user is a planner for the related trip
  const { data: proposal, error: fetchError } = await supabase
    .from('activity_proposals')
    .select('trip_id')
    .eq('id', proposalId)
    .single()

  if (fetchError || !proposal) throw new Error("Proposal not found")

  const { data: membership } = await supabase
    .from('trip_members')
    .select('role')
    .eq('trip_id', proposal.trip_id)
    .eq('user_id', user.id)
    .single()

  if (!membership || membership.role !== 'planner') {
    throw new Error("Only planners can approve proposals")
  }

  const { error } = await supabase
    .from('activity_proposals')
    .update({
      status: 'approved',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', proposalId)

  if (error) throw new Error("Failed to approve proposal")
}

// ─── Reject Proposal ──────────────────────────────────────────────────

export async function rejectProposal(proposalId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  const { error } = await supabase
    .from('activity_proposals')
    .update({
      status: 'rejected',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', proposalId)

  if (error) throw new Error("Failed to reject proposal")
}

// ─── Get All Proposals for a Trip ─────────────────────────────────────

export async function getProposals(tripId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase
    .from('activity_proposals')
    .select('*, profiles:proposed_by(*)')
    .eq('trip_id', tripId)
    .order('created_at', { ascending: false })

  if (error) throw new Error("Failed to fetch proposals")
  return data || []
}

// ─── Finalize All Approved Queries ────────────────────────────────────
// Collects all approved proposals, sends to mock API, applies changes

export async function finalizeApprovedQueries(tripId: string) {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")

  const supabase = await createSupabaseServerClient()

  // Verify planner role
  const { data: membership } = await supabase
    .from('trip_members')
    .select('role')
    .eq('trip_id', tripId)
    .eq('user_id', user.id)
    .single()

  if (!membership || membership.role !== 'planner') {
    throw new Error("Only planners can finalize queries")
  }

  // Get all approved proposals
  const { data: approved, error: fetchError } = await supabase
    .from('activity_proposals')
    .select('*')
    .eq('trip_id', tripId)
    .eq('status', 'approved')

  if (fetchError) throw new Error("Failed to fetch approved proposals")
  if (!approved || approved.length === 0) {
    throw new Error("No approved queries to finalize")
  }

  // Fetch current plan
  const { data: tripData, error: tripError } = await supabase
    .from('trips')
    .select(`
      *,
      plans (
        *,
        plan_stops (
          *,
          accommodations (*),
          itinerary_days (
            *,
            activities (*)
          )
        ),
        travel_segments (*)
      )
    `)
    .eq('id', tripId)
    .single()

  if (tripError || !tripData) throw new Error("Failed to fetch trip data")

  const currentPlan = tripData.plans?.[0]
  if (!currentPlan) throw new Error("No plan found for this trip")

  // Call the mock API
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const response = await fetch(`${origin}/api/regenerate-plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tripId,
      approvedQueries: approved,
      currentPlan,
    }),
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.error || "Mock API failed")
  }

  const result = await response.json()
  const updatedPlan = result.updatedPlan

  // Apply changes to DB — update activities based on the mock response
  if (updatedPlan?.plan_stops) {
    for (const stop of updatedPlan.plan_stops) {
      // Update accommodations
      for (const acc of stop.accommodations || []) {
        await supabase
          .from('accommodations')
          .update({ name: acc.name })
          .eq('id', acc.id)
      }

      for (const day of stop.itinerary_days || []) {
        // Get current activity IDs from DB for this day
        const { data: existingActivities } = await supabase
          .from('activities')
          .select('id')
          .eq('itinerary_day_id', day.id)

        const existingIds = new Set((existingActivities || []).map((a: { id: string }) => a.id))
        const updatedIds = new Set((day.activities || []).map((a: { id: string }) => a.id))

        // Update existing activities
        for (const act of day.activities || []) {
          if (existingIds.has(act.id)) {
            await supabase
              .from('activities')
              .update({
                name: act.name,
                notes: act.notes,
                start_time: act.start_time,
                end_time: act.end_time,
              })
              .eq('id', act.id)
          }
        }

        // Delete removed activities
        for (const id of existingIds) {
          if (!updatedIds.has(id)) {
            await supabase.from('activities').delete().eq('id', id)
          }
        }
      }
    }
  }

  // Mark all approved proposals as "applied"
  await supabase
    .from('activity_proposals')
    .update({ status: 'rejected' }) // Use rejected as "applied" since no "applied" enum value
    .eq('trip_id', tripId)
    .eq('status', 'approved')

  // Note: ideally we'd have an 'applied' status in the enum,
  // but for now 'rejected' will close them out.
  // The UI will distinguish by timestamp.

  return {
    success: true,
    queriesProcessed: approved.length,
  }
}