import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(
    req: Request,
    { params }: { params: Promise<{ tripId: string }> }
) {
    const supabase = await createSupabaseServerClient()
    const { tripId } = await params

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Step 1: Fetch the trip itself 
    // Try two approaches: first via trip_members, then via created_by
    let trip = null

    const { data: tripViaMember } = await supabase
        .from("trips")
        .select("*")
        .eq("id", tripId)
        .single()

    if (tripViaMember) {
        trip = tripViaMember
    }

    if (!trip) {
        return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    // Verify the user owns this trip (since RLS might not cover this)
    // We check created_by OR trip_members
    if (trip.created_by !== user.id) {
        const { data: membership } = await supabase
            .from("trip_members")
            .select("user_id")
            .eq("trip_id", tripId)
            .eq("user_id", user.id)
            .single()

        if (!membership) {
            return NextResponse.json({ error: "Not authorized" }, { status: 403 })
        }
    }

    // Step 2: Fetch plans for this trip (may bypass RLS since we verified ownership)
    const { data: plans } = await supabase
        .from("plans")
        .select("*")
        .eq("trip_id", tripId)

    const plan = plans?.[0] || null

    // Step 3: Fetch plan_stops (no RLS on this table)
    let planStops: any[] = []
    if (plan) {
        const { data: stops } = await supabase
            .from("plan_stops")
            .select("*")
            .eq("plan_id", plan.id)
            .order("stop_order", { ascending: true })

        planStops = stops || []
    }

    // Step 4: Fetch itinerary_days for each stop (no RLS)
    for (const stop of planStops) {
        const { data: days } = await supabase
            .from("itinerary_days")
            .select("*")
            .eq("stop_id", stop.id)
            .order("day_number", { ascending: true })

        stop.itinerary_days = days || []

        // Step 5: Fetch activities for each day (no RLS)
        for (const day of stop.itinerary_days) {
            const { data: activities } = await supabase
                .from("activities")
                .select("*")
                .eq("itinerary_day_id", day.id)
                .order("start_time", { ascending: true })

            day.activities = activities || []
        }

        // Fetch accommodations (no RLS)
        const { data: accommodations } = await supabase
            .from("accommodations")
            .select("*")
            .eq("stop_id", stop.id)

        stop.accommodations = accommodations || []
    }

    // Step 6: Fetch travel segments (no RLS)
    let travelSegments: any[] = []
    if (plan) {
        const { data: segments } = await supabase
            .from("travel_segments")
            .select("*")
            .eq("plan_id", plan.id)

        travelSegments = segments || []
    }

    // Assemble the response
    const fullTrip = {
        ...trip,
        plans: plan
            ? [
                {
                    ...plan,
                    plan_stops: planStops,
                    travel_segments: travelSegments,
                },
            ]
            : [],
    }

    return NextResponse.json(fullTrip)
}
