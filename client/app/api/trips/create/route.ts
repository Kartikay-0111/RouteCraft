import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { createTripFromJson } from "@/lib/convert"

export async function POST(req: Request) {
    const supabase = await createSupabaseServerClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const body = await req.json()

        // First, try the full convert approach
        const result = await createTripFromJson(supabase, body, user.id)

        if (result.success) {
            return NextResponse.json({
                message: "Trip created successfully (full schema)",
                tripId: result.tripId,
            })
        }

        // If convert.ts failed, log the error and try a simpler fallback:
        // Just store the trip + raw JSON payload
        console.error("Full convert failed, trying fallback:", result.error)

        const summary = body.trip_summary
        const itinerary = body.itinerary
        const startDate = itinerary[0]?.date
        const endDate = itinerary[itinerary.length - 1]?.date

        // Fallback Step 1: Insert trip
        const { data: tripRow, error: tripErr } = await supabase
            .from("trips")
            .insert({
                title: `${summary.from} → ${summary.to}`,
                start_date: startDate,
                end_date: endDate,
                status: "planning",
                created_by: user.id,
            })
            .select()
            .single()

        if (tripErr) {
            return NextResponse.json(
                {
                    error: "Fallback: trips insert failed",
                    details: tripErr,
                    hint: "Check RLS policy on trips table. The 'created_by' must equal auth.uid().",
                    userId: user.id,
                },
                { status: 500 }
            )
        }

        // Fallback Step 2: Insert trip_member (creator as planner)
        const { error: memberErr } = await supabase
            .from("trip_members")
            .insert({
                trip_id: tripRow.id,
                user_id: user.id,
                role: "planner",
                status: "accepted",
            })

        if (memberErr) {
            // trip_members insert failed — this is a known RLS circular issue
            // Log it but continue, the trip itself was created
            console.warn("trip_members insert failed (RLS issue):", memberErr.message)
        }

        // Fallback Step 3: Insert plan
        const { data: planRow, error: planErr } = await supabase
            .from("plans")
            .insert({
                trip_id: tripRow.id,
                total_estimated_cost: summary.estimated_cost_breakdown.total_inr,
                is_finalized: false,
            })
            .select()
            .single()

        if (planErr) {
            console.warn("plans insert failed:", planErr.message)
            // Return partial success — trip was created
            return NextResponse.json({
                message: "Trip created but plan insert failed (check RLS on plans table)",
                tripId: tripRow.id,
                planError: planErr.message,
            })
        }

        // Fallback Step 4: Insert plan_stops
        const { data: originStop, error: originErr } = await supabase
            .from("plan_stops")
            .insert({
                plan_id: planRow.id,
                city_name: summary.from,
                arrival_date: startDate,
                departure_date: startDate,
                stop_order: 1,
            })
            .select()
            .single()

        const { data: destStop, error: destErr } = await supabase
            .from("plan_stops")
            .insert({
                plan_id: planRow.id,
                city_name: summary.to,
                arrival_date: startDate,
                departure_date: endDate,
                stop_order: 2,
            })
            .select()
            .single()

        if (originErr || destErr) {
            console.warn("plan_stops insert failed:", originErr?.message, destErr?.message)
            return NextResponse.json({
                message: "Trip+Plan created but stops failed (check RLS on plan_stops table)",
                tripId: tripRow.id,
                planId: planRow.id,
                stopsError: { origin: originErr?.message, dest: destErr?.message },
            })
        }

        // Fallback Step 5: Insert itinerary_days and activities
        let daysInserted = 0
        let activitiesInserted = 0
        const errors: string[] = []

        for (const day of itinerary) {
            const { data: dayRow, error: dayErr } = await supabase
                .from("itinerary_days")
                .insert({
                    stop_id: destStop!.id,
                    day_number: day.day,
                    date: day.date,
                })
                .select()
                .single()

            if (dayErr) {
                errors.push(`Day ${day.day}: ${dayErr.message}`)
                continue
            }
            daysInserted++

            // Insert ALL events as activities (including flights, hotels, transfers)
            // so TripItinerary can display them on the day-by-day timeline
            if (day.events && day.events.length > 0) {
                const rows = day.events.map((event: any) => ({
                    itinerary_day_id: dayRow.id,
                    name: event.title,
                    type: event.type,
                    start_time: event.time_start,
                    end_time: event.time_end,
                    estimated_cost: event.cost_inr,
                    notes: event.notes || event.details,
                    created_by: user.id,
                }))

                const { error: actErr } = await supabase
                    .from("activities")
                    .insert(rows)

                if (actErr) {
                    errors.push(`Activities day ${day.day}: ${actErr.message}`)
                } else {
                    activitiesInserted += day.events.length
                }
            }
        }

        // Fallback Step 6: Insert travel segments (flights)
        let segmentsInserted = 0
        const flightEvents = itinerary.flatMap((day: any) =>
            day.events
                .filter((e: any) => e.type === "flight")
                .map((e: any) => ({ ...e, date: day.date }))
        )

        for (const flight of flightEvents) {
            const flightDayIndex = itinerary.findIndex((d: any) => d.date === flight.date)
            const isOutbound = flightDayIndex < itinerary.length / 2

            const { error: segErr } = await supabase
                .from("travel_segments")
                .insert({
                    plan_id: planRow.id,
                    from_stop_id: isOutbound ? originStop!.id : destStop!.id,
                    to_stop_id: isOutbound ? destStop!.id : originStop!.id,
                    type: "flight",
                    departure_time: `${flight.date}T${flight.time_start}:00`,
                    arrival_time: `${flight.date}T${flight.time_end}:00`,
                    provider: flight.title,
                    cost: flight.cost_inr,
                    duration_minutes: parseInt(
                        flight.details.match(/Duration:\s*(\d+)/)?.[1] ?? "0"
                    ),
                    metadata: { details: flight.details, notes: flight.notes },
                })

            if (segErr) {
                errors.push(`Flight segment: ${segErr.message}`)
            } else {
                segmentsInserted++
            }
        }

        // Fallback Step 7: Insert accommodation
        const checkinEvent = itinerary
            .flatMap((day: any) => day.events)
            .find((e: any) => e.type === "hotel_checkin")

        if (checkinEvent) {
            const ratingMatch = checkinEvent.details.match(/⭐([\d.]+)/)
            const rating = ratingMatch ? parseFloat(ratingMatch[1]) : null
            const priceMatch = checkinEvent.details.match(/₹([\d,]+)\/night/)
            const costPerNight = priceMatch
                ? parseFloat(priceMatch[1].replace(/,/g, ""))
                : checkinEvent.cost_inr

            const checkinDay = itinerary.find((day: any) =>
                day.events.some((e: any) => e.type === "hotel_checkin")
            )
            const checkoutDay = itinerary.find((day: any) =>
                day.events.some((e: any) => e.type === "hotel_checkout")
            )

            const { error: accErr } = await supabase
                .from("accommodations")
                .insert({
                    stop_id: destStop!.id,
                    name: checkinEvent.title.replace("Check-in at ", ""),
                    check_in: checkinDay?.date ?? startDate,
                    check_out: checkoutDay?.date ?? endDate,
                    cost_per_night: costPerNight,
                    total_cost: costPerNight * summary.duration_nights,
                    rating: rating,
                    metadata: { details: checkinEvent.details, notes: checkinEvent.notes },
                })

            if (accErr) {
                errors.push(`Accommodation: ${accErr.message}`)
            }
        }

        return NextResponse.json({
            message: "Trip created via fallback",
            tripId: tripRow.id,
            planId: planRow.id,
            stats: {
                daysInserted,
                activitiesInserted,
                segmentsInserted,
            },
            errors: errors.length > 0 ? errors : undefined,
        })
    } catch (err: any) {
        return NextResponse.json(
            { error: err.message, stack: err.stack },
            { status: 500 }
        )
    }
}
