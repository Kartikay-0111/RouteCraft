import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/getUser"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import Link from "next/link"
import { MapPin, CalendarDays, Users, ChevronRight } from "lucide-react"

export default async function TripsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const supabase = await createSupabaseServerClient()

  // Fetch ALL trips the user is an accepted member of (includes planner + member roles)
  const { data: memberships } = await supabase
    .from("trip_members")
    .select(`
      role,
      trips (
        id,
        title,
        start_date,
        end_date,
        status,
        trip_members (user_id)
      )
    `)
    .eq("user_id", user.id)
    .eq("status", "accepted")
    .order("joined_at", { ascending: false })

  const trips = (memberships || [])
    .map((m: any) => ({ ...m.trips, role: m.role }))
    .filter((t: any) => t?.id)

  return (
    <div className="p-8 space-y-8">
      <div>
        <p className="eyebrow">My Trips</p>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white-smoke">
          Trips
        </h1>
        <p className="font-body text-sm text-steel mt-1">
          Select a trip to open the collaborative workspace.
        </p>
      </div>

      <div className="h-[3px] w-12 bg-gold" />

      {trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <MapPin className="w-12 h-12 text-steel/30 mb-4" />
          <p className="font-display text-xl font-bold uppercase tracking-wider text-steel">
            No Trips Yet
          </p>
          <p className="text-sm text-steel-light mt-2 max-w-sm">
            You haven&apos;t been added to any trips. Create a trip or ask a planner to invite you.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip: any) => (
            <div
              key={trip.id}
              className="group relative bg-carbon-mid border border-steel/15 overflow-hidden transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-racing-red/40 before:absolute before:top-0 before:left-0 before:w-full before:h-0.5 before:bg-racing-red before:scale-x-0 before:origin-left before:transition-transform before:duration-400 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-x-100"
            >

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <span className="font-display text-[0.62rem] font-semibold tracking-[0.2em] uppercase text-steel">
                    {trip.role === "planner" ? "★ Planner" : "Member"}
                  </span>
                  <span
                    className={`font-display text-[0.62rem] font-bold tracking-[0.2em] uppercase px-2 py-0.5 border ${trip.status === "planning"
                      ? "border-gold/30 text-gold bg-gold/5"
                      : trip.status === "active"
                        ? "border-green-500/30 text-green-400 bg-green-500/5"
                        : "border-steel/30 text-steel bg-steel/5"
                      }`}
                  >
                    {trip.status}
                  </span>
                </div>

                <h3 className="font-display text-lg font-extrabold uppercase tracking-wide text-white-smoke mb-3 leading-tight">
                  {trip.title}
                </h3>

                <div className="flex items-center gap-4 text-xs text-steel-light">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />
                    {new Date(trip.start_date).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    —{" "}
                    {new Date(trip.end_date).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />````
                    {trip.trip_members?.length || 0}
                  </span>
                </div>

              </div>
              <div className="flex gap-2 mt-4 pt-3 px-6 pb-6 border-t border-steel/10">
                <Link
                  href={`/trips/${trip.id}/itinerary`}
                  className="flex-1 flex items-center justify-center gap-1 font-display text-xs font-semibold tracking-[0.15em] uppercase text-racing-red  duration-250 z-10 relative"
                >
                  See Itinerary
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={`/trips/${trip.id}`}
                  className="flex-1 flex items-center justify-center gap-1 font-display text-xs font-semibold tracking-[0.15em] uppercase text-racing-red duration-250 z-10 relative"
                >
                  Open in Workspace
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
