import { SupabaseClient } from "@supabase/supabase-js"

// ── Types matching the AI-generated JSON ────────────────────────────────────

interface TripEvent {
    time_start: string
    time_end: string
    type: string
    title: string
    details: string
    cost_inr: number
    notes: string
}

interface ItineraryDay {
    day: number
    date: string
    theme: string
    events: TripEvent[]
}

interface CostBreakdown {
    flights_inr: number
    hotel_inr: number
    transfers_inr: number
    food_inr: number
    sightseeing_inr: number
    total_inr: number
}

interface TripSummary {
    from: string
    to: string
    travel_dates: string
    duration_nights: number
    travellers: number
    estimated_cost_breakdown: CostBreakdown
}

interface TripJson {
    trip_summary: TripSummary
    itinerary: ItineraryDay[]
}

// ── Main function ───────────────────────────────────────────────────────────

export async function createTripFromJson(
    supabase: SupabaseClient,
    data: TripJson,
    userId: string
) {
    try {
        const summary = data.trip_summary
        const itinerary = data.itinerary

        // Derive start/end dates from itinerary
        const startDate = itinerary[0].date
        const endDate = itinerary[itinerary.length - 1].date

        // ── 1. Create Trip ──────────────────────────────────────────────────────
        const { data: tripRow, error: tripError } = await supabase
            .from("trips")
            .insert({
                title: `${summary.from} → ${summary.to}`,
                start_date: startDate,
                end_date: endDate,
                status: "planning",
                created_by: userId,
            })
            .select()
            .single()

        if (tripError) throw tripError
        const tripId = tripRow.id

        // ── 2. Add creator as planner in trip_members ───────────────────────────
        const { error: memberError } = await supabase
            .from("trip_members")
            .insert({
                trip_id: tripId,
                user_id: userId,
                role: "planner",
                status: "accepted",
            })

        if (memberError) throw memberError

        // ── 3. Create Plan ──────────────────────────────────────────────────────
        const { data: planRow, error: planError } = await supabase
            .from("plans")
            .insert({
                trip_id: tripId,
                total_estimated_cost: summary.estimated_cost_breakdown.total_inr,
                is_finalized: false,
            })
            .select()
            .single()

        if (planError) throw planError
        const planId = planRow.id

        // ── 4. Create Plan Stops (origin + destination) ─────────────────────────
        // Origin city (stop_order: 1)
        const { data: originStopRow, error: originStopError } = await supabase
            .from("plan_stops")
            .insert({
                plan_id: planId,
                city_name: summary.from,
                arrival_date: startDate,
                departure_date: startDate,
                stop_order: 1,
            })
            .select()
            .single()

        if (originStopError) throw originStopError
        const originStopId = originStopRow.id

        // Destination city (stop_order: 2)
        const { data: stopRow, error: stopError } = await supabase
            .from("plan_stops")
            .insert({
                plan_id: planId,
                city_name: summary.to,
                arrival_date: startDate,
                departure_date: endDate,
                stop_order: 2,
            })
            .select()
            .single()

        if (stopError) throw stopError
        const stopId = stopRow.id

        // ── 5. Extract & insert accommodation from events ───────────────────────
        const checkinEvent = itinerary
            .flatMap((day) => day.events)
            .find((e) => e.type === "hotel_checkin")

        if (checkinEvent) {
            // Parse rating from details like "⭐4.1 | ₹2,366/night | ..."
            const ratingMatch = checkinEvent.details.match(/⭐([\d.]+)/)
            const rating = ratingMatch ? parseFloat(ratingMatch[1]) : null

            // Parse cost_per_night from details
            const priceMatch = checkinEvent.details.match(/₹([\d,]+)\/night/)
            const costPerNight = priceMatch
                ? parseFloat(priceMatch[1].replace(/,/g, ""))
                : checkinEvent.cost_inr

            const checkinDay = itinerary.find((day) =>
                day.events.some((e) => e.type === "hotel_checkin")
            )
            const checkoutDay = itinerary.find((day) =>
                day.events.some((e) => e.type === "hotel_checkout")
            )

            const { error: accError } = await supabase
                .from("accommodations")
                .insert({
                    stop_id: stopId,
                    name: checkinEvent.title.replace("Check-in at ", ""),
                    check_in: checkinDay?.date ?? startDate,
                    check_out: checkoutDay?.date ?? endDate,
                    cost_per_night: costPerNight,
                    total_cost: costPerNight * summary.duration_nights,
                    rating: rating,
                    metadata: {
                        details: checkinEvent.details,
                        notes: checkinEvent.notes,
                    },
                })

            if (accError) throw accError
        }

        // ── 6. Insert travel segments (flights) ─────────────────────────────────
        const flightEvents = itinerary.flatMap((day) =>
            day.events
                .filter((e) => e.type === "flight")
                .map((e) => ({ ...e, date: day.date }))
        )

        for (const flight of flightEvents) {
            // Determine direction: outbound or return based on day position
            const flightDayIndex = itinerary.findIndex((d) => d.date === flight.date)
            const isOutbound = flightDayIndex < itinerary.length / 2

            const { error: segError } = await supabase
                .from("travel_segments")
                .insert({
                    plan_id: planId,
                    from_stop_id: isOutbound ? originStopId : stopId,
                    to_stop_id: isOutbound ? stopId : originStopId,
                    type: "flight",
                    departure_time: `${flight.date}T${flight.time_start}:00`,
                    arrival_time: `${flight.date}T${flight.time_end}:00`,
                    provider: flight.title,
                    cost: flight.cost_inr,
                    duration_minutes: parseInt(
                        flight.details.match(/Duration:\s*(\d+)/)?.[1] ?? "0"
                    ),
                    metadata: {
                        details: flight.details,
                        notes: flight.notes,
                    },
                })

            if (segError) {
                console.warn("Travel segment insert failed:", segError.message)
            }
        }

        // ── 7. Insert itinerary days + activities ────────────────────────────────
        for (const day of itinerary) {
            const { data: dayRow, error: dayError } = await supabase
                .from("itinerary_days")
                .insert({
                    stop_id: stopId,
                    day_number: day.day,
                    date: day.date,
                })
                .select()
                .single()

            if (dayError) throw dayError
            const dayId = dayRow.id

            // Filter out flight/hotel events — they're handled as segments/accommodations
            const activityEvents = day.events.filter(
                (e) =>
                    e.type !== "flight" &&
                    e.type !== "hotel_checkin" &&
                    e.type !== "hotel_checkout" &&
                    e.type !== "airport_transfer"
            )

            if (activityEvents.length > 0) {
                const activitiesToInsert = activityEvents.map((event) => ({
                    itinerary_day_id: dayId,
                    name: event.title,
                    type: event.type,
                    start_time: event.time_start,
                    end_time: event.time_end,
                    estimated_cost: event.cost_inr,
                    notes: event.notes,
                    created_by: userId,
                }))

                const { error: actError } = await supabase
                    .from("activities")
                    .insert(activitiesToInsert)

                if (actError) throw actError
            }

            // Insert airport_transfer as travel segment (local_transport)
            // Uses origin↔destination stops to satisfy from_stop_id <> to_stop_id constraint
            const transferEvents = day.events.filter(
                (e) => e.type === "airport_transfer"
            )
            for (const transfer of transferEvents) {
                const { error: transferSegError } = await supabase
                    .from("travel_segments")
                    .insert({
                        plan_id: planId,
                        from_stop_id: stopId,
                        to_stop_id: originStopId,
                        type: "local_transport",
                        departure_time: `${day.date}T${transfer.time_start}:00`,
                        arrival_time: `${day.date}T${transfer.time_end}:00`,
                        provider: transfer.details,
                        cost: transfer.cost_inr,
                        metadata: { notes: transfer.notes },
                    })

                if (transferSegError) {
                    console.warn("Transfer segment insert failed:", transferSegError.message)
                }
            }
        }

        return { success: true, tripId }
    } catch (error) {
        console.error("Trip creation failed:", error)
        return { success: false, error }
    }
}