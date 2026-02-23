import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/**
 * POST /api/regenerate-plan
 * Mock API — accepts approved queries and returns a "modified" itinerary.
 * In production, this would call an AI service to regenerate the plan.
 * 
 * Body: { tripId, approvedQueries: [...], currentPlan: {...} }
 * Returns: { success: true, updatedPlan: {...} }
 */
export async function POST(req: Request) {
    const supabase = await createSupabaseServerClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { tripId, approvedQueries, currentPlan } = body

    if (!tripId || !approvedQueries || !currentPlan) {
        return NextResponse.json(
            { error: "Missing required fields: tripId, approvedQueries, currentPlan" },
            { status: 400 }
        )
    }

    // Verify user is a planner for this trip
    const { data: membership } = await supabase
        .from("trip_members")
        .select("role")
        .eq("trip_id", tripId)
        .eq("user_id", user.id)
        .single()

    if (!membership || membership.role !== "planner") {
        return NextResponse.json(
            { error: "Only planners can finalize queries" },
            { status: 403 }
        )
    }

    // ─── MOCK LOGIC ────────────────────────────────────────────────────
    // In a real implementation, this would send the current plan + queries
    // to an AI service and get back a regenerated itinerary.
    //
    // For now, we simply return the current plan with mock modifications
    // applied based on the query types.
    // ────────────────────────────────────────────────────────────────────

    const updatedPlan = JSON.parse(JSON.stringify(currentPlan)) // deep clone

    // Apply mock changes based on query types
    for (const query of approvedQueries) {
        const payload = query.activity_payload || {}
        const type = query.proposal_type

        if (type === "replace" && payload.activity_id) {
            // Mock: rename the activity with a "[Updated]" prefix
            if (updatedPlan.plan_stops) {
                for (const stop of updatedPlan.plan_stops) {
                    for (const day of stop.itinerary_days || []) {
                        for (const act of day.activities || []) {
                            if (act.id === payload.activity_id) {
                                act.name = `[Updated] ${act.name}`
                                if (payload.note) act.notes = payload.note
                            }
                        }
                    }
                }
            }
        } else if (type === "update_time" && payload.activity_id) {
            // Mock: shift time by 1 hour
            if (updatedPlan.plan_stops) {
                for (const stop of updatedPlan.plan_stops) {
                    for (const day of stop.itinerary_days || []) {
                        for (const act of day.activities || []) {
                            if (act.id === payload.activity_id) {
                                act.notes = `[Time updated] ${payload.note || ""}`
                            }
                        }
                    }
                }
            }
        } else if (type === "remove" && payload.activity_id) {
            // Mock: mark as removed in notes
            if (updatedPlan.plan_stops) {
                for (const stop of updatedPlan.plan_stops) {
                    for (const day of stop.itinerary_days || []) {
                        day.activities = (day.activities || []).filter(
                            (act: { id: string }) => act.id !== payload.activity_id
                        )
                    }
                }
            }
        } else if (type === "accommodation_query") {
            // Mock: update accommodation notes
            if (updatedPlan.plan_stops && payload.stop_id) {
                for (const stop of updatedPlan.plan_stops) {
                    if (stop.id === payload.stop_id) {
                        for (const acc of stop.accommodations || []) {
                            acc.name = `[Updated] ${acc.name}`
                        }
                    }
                }
            }
        } else if (type === "travel_query") {
            // Mock: update travel segment notes  
            if (updatedPlan.travel_segments && payload.segment_id) {
                for (const seg of updatedPlan.travel_segments) {
                    if (seg.id === payload.segment_id) {
                        seg.type = seg.type // keep same, just acknowledge
                    }
                }
            }
        }
        // For "general_query" and "add" types, no mock modification needed
    }

    return NextResponse.json({
        success: true,
        updatedPlan,
        queriesProcessed: approvedQueries.length,
        message: `Mock API: processed ${approvedQueries.length} queries. Replace this with a real AI service.`,
    })
}
