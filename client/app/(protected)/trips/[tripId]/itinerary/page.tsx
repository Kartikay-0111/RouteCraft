"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Loader2, Plane } from "lucide-react"
import TripItineraryRenderer from "../components/TripItineraryRenderer"
import type { Plan, TripData } from "../shared/types"

type ItineraryTripData = Pick<
    TripData,
    "id" | "title" | "start_date" | "end_date" | "status"
> & {
    plans?: Plan[]
}

export default function TripItineraryPage() {
    const { tripId } = useParams<{ tripId: string }>()
    const router = useRouter()
    const [trip, setTrip] = useState<ItineraryTripData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function fetchTrip() {
            try {
                const res = await fetch(`/api/trips/${tripId}`)
                if (!res.ok) {
                    const err = await res.json()
                    throw new Error(err.error || "Failed to load trip")
                }
                const data = await res.json()

                // Sort plan_stops and nested data
                const plan = data.plans?.[0]
                if (plan?.plan_stops) {
                    plan.plan_stops.sort(
                        (a: any, b: any) => a.stop_order - b.stop_order
                    )
                    plan.plan_stops.forEach((stop: any) => {
                        stop.itinerary_days?.sort(
                            (a: any, b: any) => a.day_number - b.day_number
                        )
                        stop.itinerary_days?.forEach((day: any) => {
                            day.activities?.sort((a: any, b: any) => {
                                const timeA = a.start_time || "99:99"
                                const timeB = b.start_time || "99:99"
                                return timeA.localeCompare(timeB)
                            })
                        })
                    })
                }

                setTrip(data as ItineraryTripData)
            } catch (err: any) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        if (tripId) fetchTrip()
    }, [tripId])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
                <div className="relative">
                    <div className="w-20 h-20 border-2 border-racing-red/20 flex items-center justify-center">
                        <Plane className="w-8 h-8 text-racing-red animate-pulse" />
                    </div>
                    <div className="absolute inset-0 border-2 border-racing-red/30 animate-ping" />
                </div>
                <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-racing-red animate-spin" />
                    <span className="font-display text-xs font-bold tracking-[0.2em] uppercase text-steel">
                        Loading Itinerary
                    </span>
                </div>
            </div>
        )
    }

    if (error || !trip) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
                <p className="font-display text-sm font-bold uppercase tracking-wider text-racing-red">
                    {error || "Trip not found"}
                </p>
                <button
                    onClick={() => router.push("/trips")}
                    className="px-6 py-3 border border-steel/20 font-display text-xs font-bold uppercase tracking-[0.2em] text-steel
                     hover:border-racing-red/40 hover:text-racing-red transition-all duration-300"
                >
                    Back to Trips
                </button>
            </div>
        )
    }

    return <TripItineraryRenderer trip={trip} mode="view" />
}