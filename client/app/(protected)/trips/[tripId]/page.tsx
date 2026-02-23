import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import WorkspaceClient from "./workspace/WorkspaceClient"

export default async function TripWorkspacePage({ params }: { params: Promise<{ tripId: string }> }) {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const { tripId } = await params
  const supabase = await createSupabaseServerClient()

  // Fetch full trip data with all nested relations
  const { data: tripData, error: tripError } = await supabase
    .from('trips')
    .select(`
      *,
      trip_members (
        *,
        profiles (*)
      ),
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
      ),
      trip_messages (
        *,
        profiles:sender_id (*)
      ),
      activity_proposals (
        *,
        profiles:proposed_by (*)
      )
    `)
    .eq('id', tripId)
    .order('created_at', { referencedTable: 'trip_messages', ascending: true })
    .order('created_at', { referencedTable: 'activity_proposals', ascending: false })
    .single()

  if (tripError || !tripData) redirect("/dashboard")

  // Verify membership
  const currentMember = tripData.trip_members?.find(
    (m: { user_id: string }) => m.user_id === user.id
  )
  if (!currentMember) redirect("/dashboard")

  // Sort plan stops by stop_order, itinerary days by day_number
  if (tripData.plans?.[0]?.plan_stops) {
    tripData.plans[0].plan_stops.sort(
      (a: { stop_order: number }, b: { stop_order: number }) => a.stop_order - b.stop_order
    )
    tripData.plans[0].plan_stops.forEach((stop: { itinerary_days?: { day_number: number }[] }) => {
      stop.itinerary_days?.sort(
        (a: { day_number: number }, b: { day_number: number }) => a.day_number - b.day_number
      )
    })
  }

  return (
    <WorkspaceClient
      initialData={tripData}
      currentUser={{
        id: user.id,
        email: user.email || "",
        full_name: user.user_metadata?.full_name || user.email || "User"
      }}
      role={currentMember.role}
    />
  )
}