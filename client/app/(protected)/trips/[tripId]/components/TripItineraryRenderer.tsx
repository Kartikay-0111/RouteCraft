"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Plane,
  Hotel,
  Landmark,
  Car,
  Clock,
  IndianRupee,
  Calendar,
  MapPin,
  ArrowLeft,
  Star,
  Coffee,
  Moon,
  Sun,
} from "lucide-react"
import type { Plan, TripData } from "../shared/types"

type ItineraryTripData = Pick<TripData, "id" | "title" | "start_date" | "end_date" | "status"> & {
  plans?: Plan[]
}

interface TripItineraryRendererProps {
  trip: ItineraryTripData
  mode?: "view" | "workspace"
}

function getEventIcon(type: string) {
  switch (type?.toLowerCase()) {
    case "flight":
      return <Plane className="w-4 h-4" />
    case "hotel_checkin":
    case "hotel_checkout":
      return <Hotel className="w-4 h-4" />
    case "breakfast":
      return <Coffee className="w-4 h-4" />
    case "lunch":
      return <Sun className="w-4 h-4" />
    case "dinner":
      return <Moon className="w-4 h-4" />
    case "sightseeing":
      return <Landmark className="w-4 h-4" />
    case "airport_transfer":
      return <Car className="w-4 h-4" />
    default:
      return <MapPin className="w-4 h-4" />
  }
}

function getEventAccent(type: string) {
  switch (type?.toLowerCase()) {
    case "flight":
      return {
        border: "border-racing-red/30",
        bg: "bg-racing-red/5",
        icon: "text-racing-red",
        glow: "hover:border-racing-red/50 hover:shadow-[0_0_30px_rgba(225,6,0,0.08)]",
        dot: "bg-racing-red",
      }
    case "hotel_checkin":
    case "hotel_checkout":
      return {
        border: "border-gold/30",
        bg: "bg-gold/5",
        icon: "text-gold",
        glow: "hover:border-gold/50 hover:shadow-[0_0_30px_rgba(212,175,55,0.08)]",
        dot: "bg-gold",
      }
    case "breakfast":
    case "lunch":
    case "dinner":
      return {
        border: "border-emerald-500/30",
        bg: "bg-emerald-500/5",
        icon: "text-emerald-400",
        glow: "hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.08)]",
        dot: "bg-emerald-400",
      }
    case "sightseeing":
      return {
        border: "border-sky-500/30",
        bg: "bg-sky-500/5",
        icon: "text-sky-400",
        glow: "hover:border-sky-500/50 hover:shadow-[0_0_30px_rgba(14,165,233,0.08)]",
        dot: "bg-sky-400",
      }
    case "airport_transfer":
      return {
        border: "border-violet-500/30",
        bg: "bg-violet-500/5",
        icon: "text-violet-400",
        glow: "hover:border-violet-500/50 hover:shadow-[0_0_30px_rgba(139,92,246,0.08)]",
        dot: "bg-violet-400",
      }
    default:
      return {
        border: "border-steel/20",
        bg: "bg-steel/5",
        icon: "text-steel",
        glow: "hover:border-steel/40",
        dot: "bg-steel",
      }
  }
}

function formatTime(time: string | null | undefined) {
  if (!time) return ""
  const t = time.includes("T") ? time.split("T")[1].slice(0, 5) : time.slice(0, 5)
  const [h, m] = t.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 || 12
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

function formatDate(dateStr: string) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, isVisible }
}

function ScrollReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const { ref, isVisible } = useScrollReveal()

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(40px)",
        transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export default function TripItineraryRenderer({
  trip,
  mode = "view",
}: TripItineraryRendererProps) {
  const plan = trip.plans?.[0]
  const stops = plan?.plan_stops || []
  const segments = plan?.travel_segments || []

  const allDays = stops.flatMap(stop =>
    (stop.itinerary_days || []).map(day => ({
      ...day,
      stopName: stop.city_name,
      stopId: stop.id,
    }))
  )

  const destStop = stops.find(s => s.stop_order === 2) || stops[stops.length - 1]
  const accommodation = destStop?.accommodations?.[0]

  const [fromCity, toCity] = trip.title.includes("→")
    ? trip.title.split("→").map(s => s.trim())
    : [trip.title, ""]

  const startDate = new Date(`${trip.start_date}T00:00:00`)
  const endDate = new Date(`${trip.end_date}T00:00:00`)
  const nights = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

  const [activeDay, setActiveDay] = useState(1)

  useEffect(() => {
    const handler = () => {
      const sections = document.querySelectorAll("[data-day]")
      let current = 1
      sections.forEach(section => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= 200) {
          current = parseInt(section.getAttribute("data-day") || "1", 10)
        }
      })
      setActiveDay(current)
    }

    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  const scrollToDay = (dayNum: number) => {
    const el = document.querySelector(`[data-day="${dayNum}"]`)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="min-h-screen bg-carbon">
      <section className="relative overflow-hidden border-b border-steel/10">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute h-[1px] bg-gradient-to-r from-transparent via-racing-red/20 to-transparent"
              style={{
                top: `${20 + i * 15}%`,
                left: "-70%",
                width: "200%",
                animation: `speedLine ${2.5 + i * 0.3}s linear infinite`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
        </div>

        <div className="relative px-6 md:px-12 pt-8 pb-12">
          <Link
            href="/trips"
            className="inline-flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel hover:text-white-smoke transition-colors duration-200 mb-8 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
            All Trips
          </Link>

          <ScrollReveal>
            <div className="flex items-baseline gap-3 mb-2">
              <div className="w-6 h-[3px] bg-racing-red shrink-0" />
              <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                Trip Itinerary
              </span>
            </div>

            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white-smoke leading-[0.95]">
              {fromCity}
              {toCity && (
                <>
                  <span className="text-steel mx-2 md:mx-4 text-2xl md:text-4xl">→</span>
                  <span className="text-racing-red">{toCity}</span>
                </>
              )}
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={200}>
            <div className="flex flex-wrap gap-6 mt-8 pt-6 border-t border-steel/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-racing-red" />
                <div>
                  <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">Dates</p>
                  <p className="font-display text-sm font-bold text-white-smoke">
                    {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-gold" />
                <div>
                  <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">Duration</p>
                  <p className="font-display text-sm font-bold text-white-smoke">
                    {nights} Night{nights !== 1 ? "s" : ""} / {nights + 1} Days
                  </p>
                </div>
              </div>
              {plan && (
                <div className="flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">Est. Cost</p>
                    <p className="font-display text-sm font-bold text-white-smoke">
                      {formatCurrency(plan.total_estimated_cost)}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-violet-400" />
                <div>
                  <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">Destinations</p>
                  <p className="font-display text-sm font-bold text-white-smoke">
                    {stops.map(s => s.city_name).join(", ")}
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        <div className="h-[3px] w-full bg-gradient-to-r from-racing-red via-gold to-racing-red" />
      </section>

      <nav className="sticky top-0 z-40 bg-carbon/90 backdrop-blur-xl border-b border-steel/10">
        <div className="px-6 md:px-12 flex items-center gap-1 overflow-x-auto py-3 no-scrollbar">
          {allDays.map(day => (
            <button
              key={day.day_number}
              onClick={() => scrollToDay(day.day_number)}
              className={`shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase transition-all duration-300 border ${activeDay === day.day_number
                ? "border-racing-red bg-racing-red/10 text-racing-red"
                : "border-transparent text-steel hover:text-white-smoke hover:border-steel/20"
                }`}
            >
              Day {day.day_number}
            </button>
          ))}

          {accommodation && (
            <button
              onClick={() => document.getElementById("accommodation")?.scrollIntoView({ behavior: "smooth" })}
              className="shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase text-steel hover:text-gold border border-transparent hover:border-gold/20 transition-all duration-300"
            >
              <Hotel className="w-3 h-3 inline mr-1" />
              Stay
            </button>
          )}
          {segments.length > 0 && (
            <button
              onClick={() => document.getElementById("flights")?.scrollIntoView({ behavior: "smooth" })}
              className="shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase text-steel hover:text-racing-red border border-transparent hover:border-racing-red/20 transition-all duration-300"
            >
              <Plane className="w-3 h-3 inline mr-1" />
              Flights
            </button>
          )}
        </div>
      </nav>

      <div className="px-6 md:px-12 py-12 max-w-5xl">
        {allDays.map((day, dayIdx) => {
          const activities = day.activities || []

          return (
            <section key={day.id} data-day={day.day_number} className="mb-16 scroll-mt-20">
              <ScrollReveal>
                <div className="flex items-center gap-4 mb-8">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 bg-carbon-mid border-2 border-racing-red/40 flex items-center justify-center">
                      <span className="font-display text-xl font-black text-racing-red">
                        {String(day.day_number).padStart(2, "0")}
                      </span>
                    </div>
                    {dayIdx < allDays.length - 1 && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-[2px] h-8 bg-gradient-to-b from-racing-red/30 to-transparent" />
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel">
                      {formatDate(day.date)} · {day.stopName}
                    </p>
                    <h2 className="font-display text-xl md:text-2xl font-black uppercase tracking-tight text-white-smoke">
                      Day {day.day_number}
                    </h2>
                  </div>

                  <span className="font-display text-[9px] font-bold tracking-[0.2em] uppercase text-steel/60 shrink-0">
                    {activities.length} Events
                  </span>
                </div>
              </ScrollReveal>

              <div className="relative ml-7 pl-8 border-l-2 border-steel/10">
                {activities.map((activity, actIdx) => {
                  const accent = getEventAccent(activity.type)

                  return (
                    <ScrollReveal key={activity.id} delay={actIdx * 80} className="mb-4 last:mb-0">
                      <div
                        className={`group relative ${accent.bg} border ${accent.border} ${accent.glow} p-5 transition-all duration-400`}
                      >
                        <div
                          className={`absolute -left-[calc(2rem+5px)] top-6 w-2.5 h-2.5 ${accent.dot} transition-transform duration-300 group-hover:scale-150`}
                        />

                        <div className="absolute -left-8 top-[26px] w-[22px] h-[1px] bg-steel/20" />

                        <div className="flex items-center justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <span className={accent.icon}>{getEventIcon(activity.type)}</span>
                            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white-smoke leading-tight">
                              {activity.name}
                            </h3>
                          </div>

                          {activity.estimated_cost > 0 && (
                            <span className="font-display text-base font-black text-gold whitespace-nowrap flex items-center gap-1">
                              <IndianRupee className="w-3.5 h-3.5" />
                              {activity.estimated_cost.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-steel/60" />
                            <span className="font-display text-[10px] font-semibold tracking-[0.15em] uppercase text-steel">
                              {formatTime(activity.start_time)}
                              {activity.end_time && ` — ${formatTime(activity.end_time)}`}
                            </span>
                          </div>
                          <span className={`font-display text-[8px] font-bold tracking-[0.2em] uppercase ${accent.icon} opacity-60`}>
                            {activity.type.replace(/_/g, " ")}
                          </span>
                        </div>

                        {activity.notes && (
                          <p className="text-xs text-steel-light leading-relaxed mt-1">{activity.notes}</p>
                        )}

                      </div>
                    </ScrollReveal>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {accommodation && (
        <section id="accommodation" className="px-6 md:px-12 py-16 border-t border-steel/10 scroll-mt-16">
          <ScrollReveal>
            <div className="max-w-5xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-6 h-[3px] bg-gold shrink-0" />
                <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                  Accommodation
                </span>
              </div>

              <div className="group bg-carbon-mid border border-gold/20 overflow-hidden hover:border-gold/40 transition-all duration-400 hover:shadow-[0_0_40px_rgba(212,175,55,0.06)]">
                <div className="h-[3px] w-full bg-gradient-to-r from-gold via-gold/60 to-gold" />

                <div className="p-8">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Hotel className="w-5 h-5 text-gold" />
                        <h3 className="font-display text-xl font-black uppercase tracking-wide text-white-smoke">
                          {accommodation.name}
                        </h3>
                      </div>
                      {accommodation.rating && (
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < Math.round(accommodation.rating ?? 0)
                                ? "text-gold fill-gold"
                                : "text-steel/30"
                                }`}
                            />
                          ))}
                          <span className="font-display text-xs font-bold text-gold ml-1">{accommodation.rating}</span>
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-display text-2xl font-black text-gold">
                        {formatCurrency(accommodation.cost_per_night)}
                      </p>
                      <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mt-1">
                        Per Night
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-steel/10">
                    <div>
                      <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Check-In</p>
                      <p className="font-display text-sm font-bold text-white-smoke">{formatDate(accommodation.check_in)}</p>
                    </div>
                    <div>
                      <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Check-Out</p>
                      <p className="font-display text-sm font-bold text-white-smoke">{formatDate(accommodation.check_out)}</p>
                    </div>
                    <div>
                      <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Nights</p>
                      <p className="font-display text-sm font-bold text-white-smoke">{nights}</p>
                    </div>
                    <div>
                      <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Total</p>
                      <p className="font-display text-sm font-bold text-gold">{formatCurrency(accommodation.total_cost)}</p>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {segments.length > 0 && (
        <section id="flights" className="px-6 md:px-12 py-16 border-t border-steel/10 scroll-mt-16">
          <ScrollReveal>
            <div className="max-w-5xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-6 h-[3px] bg-racing-red shrink-0" />
                <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                  Travel Segments
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {segments.map((seg, idx) => {
                  const fromStop = stops.find(s => s.id === seg.from_stop_id)
                  const toStop = stops.find(s => s.id === seg.to_stop_id)

                  return (
                    <ScrollReveal key={seg.id} delay={idx * 150}>
                      <div className="group bg-carbon-mid border border-racing-red/20 overflow-hidden hover:border-racing-red/40 transition-all duration-400 hover:shadow-[0_0_30px_rgba(225,6,0,0.06)]">
                        <div className="h-[2px] w-full bg-racing-red" />
                        <div className="p-6">
                          <div className="flex items-center gap-3 mb-4">
                            <Plane className="w-5 h-5 text-racing-red" />
                            <div className="flex items-center gap-2">
                              <span className="font-display text-base font-bold uppercase text-white-smoke">
                                {fromStop?.city_name || "Origin"}
                              </span>
                              <span className="text-racing-red text-lg">→</span>
                              <span className="font-display text-base font-bold uppercase text-white-smoke">
                                {toStop?.city_name || "Destination"}
                              </span>
                            </div>
                          </div>

                          {seg.provider && (
                            <p className="font-display text-xs font-semibold uppercase tracking-wider text-steel mb-4">
                              {seg.provider}
                            </p>
                          )}

                          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-steel/10">
                            <div>
                              <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Departure</p>
                              <p className="font-display text-sm font-bold text-white-smoke">{formatTime(seg.departure_time)}</p>
                            </div>
                            <div>
                              <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Duration</p>
                              <p className="font-display text-sm font-bold text-white-smoke">
                                {Math.floor(seg.duration_minutes / 60)}h {seg.duration_minutes % 60}m
                              </p>
                            </div>
                            <div>
                              <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Cost</p>
                              <p className="font-display text-base font-black text-racing-red">{formatCurrency(seg.cost)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </ScrollReveal>
                  )
                })}
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {plan && (
        <section className="px-6 md:px-12 py-16 border-t border-steel/10 bg-carbon-light">
          <ScrollReveal>
            <div className="max-w-5xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-6 h-[3px] bg-gold shrink-0" />
                <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">Trip Summary</span>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
                  <div>
                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Total Days</p>
                    <p className="font-display text-3xl font-black text-white-smoke">{allDays.length}</p>
                  </div>
                  <div>
                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Activities</p>
                    <p className="font-display text-3xl font-black text-white-smoke">
                      {allDays.reduce((acc, day) => acc + (day.activities?.length || 0), 0)}
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Flights</p>
                    <p className="font-display text-3xl font-black text-white-smoke">{segments.length}</p>
                  </div>
                  <div>
                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">Cities</p>
                    <p className="font-display text-3xl font-black text-white-smoke">{stops.length}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel mb-1">Estimated Total</p>
                  <p className="font-display text-4xl md:text-5xl font-black text-gold tracking-tight">
                    {formatCurrency(plan.total_estimated_cost)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-10 pt-8 border-t border-steel/10">
                <Link
                  href={`/trips/${trip.id}`}
                  className="flex items-center gap-2 px-6 py-3 bg-racing-red text-white-smoke border border-racing-red font-display text-xs font-bold uppercase tracking-[0.2em] hover:bg-red-dim transition-all duration-300"
                >
                  Open Workspace
                </Link>
                <Link
                  href="/audio2text"
                  className="flex items-center gap-2 px-6 py-3 border border-steel/20 bg-carbon-mid font-display text-xs font-bold uppercase tracking-[0.2em] text-steel hover:border-racing-red/40 hover:text-racing-red transition-all duration-300"
                >
                  Plan Another Trip
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      <div className="h-[3px] w-full bg-gradient-to-r from-racing-red via-gold to-racing-red" />
    </div>
  )
}
