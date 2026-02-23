'use client'

import { useEffect, useMemo, useState } from 'react'
import TripItinerary from '../itinerary/TripItinerary'
import type { Plan, TripData } from '../shared/types'

type ItineraryTripData = Pick<
  TripData,
  'id' | 'title' | 'start_date' | 'end_date' | 'status'
> & {
  plans?: Plan[]
}

interface WorkspaceMainPanelProps {
  initialData: TripData
}

export default function WorkspaceMainPanel({
  initialData,
}: WorkspaceMainPanelProps) {
  const sortedInitialData = useMemo(() => {
    const data = (typeof structuredClone === 'function'
      ? structuredClone(initialData)
      : JSON.parse(JSON.stringify(initialData))) as ItineraryTripData

    const plan = data.plans?.[0]

    if (plan?.plan_stops) {
      plan.plan_stops.sort((a, b) => a.stop_order - b.stop_order)

      plan.plan_stops.forEach(stop => {
        if (stop.itinerary_days) {
          stop.itinerary_days.sort((a, b) => a.day_number - b.day_number)

          stop.itinerary_days.forEach(day => {
            if (day.activities) {
              day.activities.sort((a, b) => {
                const timeA = a.start_time || "99:99"
                const timeB = b.start_time || "99:99"
                return timeA.localeCompare(timeB)
              })
            }
          })
        }
      })
    }
    return data
  }, [initialData])

  const [trip, setTrip] = useState<ItineraryTripData>(sortedInitialData)

  useEffect(() => {
    setTrip(sortedInitialData)
  }, [sortedInitialData])

  useEffect(() => {
    async function fetchLatestTrip() {
      try {
        const res = await fetch(`/api/trips/${initialData.id}`)
        if (!res.ok) return
        const data = (await res.json()) as ItineraryTripData

        const plan = data.plans?.[0]
        if (plan?.plan_stops) {
          plan.plan_stops.sort((a, b) => a.stop_order - b.stop_order)
          plan.plan_stops.forEach(stop => {
            stop.itinerary_days?.sort((a, b) => a.day_number - b.day_number)
            stop.itinerary_days?.forEach(day => {
              day.activities?.sort((a, b) => {
                const timeA = a.start_time || "99:99"
                const timeB = b.start_time || "99:99"
                return timeA.localeCompare(timeB)
              })
            })
          })
        }

        setTrip(data)
      } catch {
      }
    }

    void fetchLatestTrip()
  }, [initialData.id])

  return (
    <div className="flex-1 overflow-y-auto min-h-0 relative">
      <TripItinerary
        trip={trip as any}
        mode={2}
      />
    </div>
  )
}
