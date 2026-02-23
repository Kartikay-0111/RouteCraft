"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
    Plane,
    Hotel,
    UtensilsCrossed,
    Landmark,
    Car,
    Clock,
    IndianRupee,
    Calendar,
    Users,
    MapPin,
    ChevronDown,
    ArrowLeft,
    Star,
    Coffee,
    Moon,
    Sunrise,
    Sun,
    Loader2,
} from "lucide-react"
import { supabase } from "@/lib/supabase/client"

/* ─── Types ───────────────────────────────────────────────────────── */

interface Activity {
    id: string
    name: string
    type: string
    start_time?: string | null
    end_time?: string | null
    estimated_cost: number
    notes?: string | null
    created_by?: string
}

interface ItineraryDay {
    id: string
    day_number: number
    date: string
    activities?: Activity[]
}

interface Accommodation {
    id: string
    name: string
    check_in: string
    check_out: string
    cost_per_night: number
    total_cost: number
    rating?: number | null
    metadata?: any
}

interface PlanStop {
    id: string
    city_name: string
    arrival_date: string
    departure_date: string
    stop_order: number
    accommodations?: Accommodation[]
    itinerary_days?: ItineraryDay[]
}

interface TravelSegment {
    id: string
    from_stop_id: string
    to_stop_id: string
    type: string
    departure_time: string
    arrival_time: string
    cost: number
    duration_minutes: number
    provider?: string
    metadata?: any
}

interface Plan {
    id: string
    total_estimated_cost: number
    is_finalized: boolean
    plan_stops?: PlanStop[]
    travel_segments?: TravelSegment[]
}

interface TripData {
    id: string
    title: string
    start_date: string
    end_date: string
    status: string
    plans?: Plan[]
}

/* ─── Helpers ─────────────────────────────────────────────────────── */

function getEventIcon(type: string) {
    switch (type) {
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
    switch (type) {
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
    // Handle both "HH:MM" and full ISO datetime strings
    const t = time.includes("T") ? time.split("T")[1].slice(0, 5) : time.slice(0, 5)
    const [h, m] = t.split(":").map(Number)
    const ampm = h >= 12 ? "PM" : "AM"
    const h12 = h % 12 || 12
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

function formatDate(dateStr: string) {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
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

function getDayThemeIcon(dayNum: number) {
    if (dayNum === 1) return <Sunrise className="w-4 h-4 text-gold" />
    return <Sun className="w-4 h-4 text-gold" />
}

/* ─── Scroll Animation Hook ──────────────────────────────────────── */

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

/* ─── Component ───────────────────────────────────────────────────── */

export default function TripItinerary({
    trip,
    mode = 1,
}: {
    trip: TripData
    mode?: number | string
}) {
    const [promptingItemId, setPromptingItemId] = useState<string | null>(null)
    const [proposalText, setProposalText] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleContextMenu = (e: React.MouseEvent, id: string) => {
        if (Number(mode) === 2) {
            e.preventDefault()
            setPromptingItemId(promptingItemId === id ? null : id)
            setProposalText("")
        }
    }

    const handleSubmitProposal = async (itemId: string, type: "activity" | "accommodation" | "travel", originalData: any) => {
        if (!proposalText.trim()) return

        setIsSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                console.error("User not found")
                return
            }

            const payload = proposalText.trim()

            let activityTitle = ""
            let activityType = ""

            if (type === "activity") {
                activityTitle = originalData.name
                activityType = originalData.type
            } else if (type === "accommodation") {
                activityTitle = originalData.name
                activityType = "accommodation"
            } else if (type === "travel") {
                activityTitle = `${originalData.from_city || "Origin"} → ${originalData.to_city || "Destination"}`
                activityType = originalData.type
            }

            const { error } = await supabase.from("activity_proposals").insert({
                trip_id: trip.id,
                proposed_by: user.id,
                proposal_type: `${type}_update`,
                activity_payload: payload,
                activity_title: activityTitle,
                activity_type: activityType,
                status: "pending"
            })

            if (error) throw error

            setPromptingItemId(null)
            setProposalText("")
        } catch (error) {
            console.error("Error submitting proposal:", error)
        } finally {
            setIsSubmitting(false)
        }
    }
    const plan = trip.plans?.[0]
    const stops = plan?.plan_stops || []
    const segments = plan?.travel_segments || []

    // Gather all days across all stops
    const allDays = stops.flatMap((stop) =>
        (stop.itinerary_days || []).map((day) => ({
            ...day,
            stopName: stop.city_name,
            stopId: stop.id,
        }))
    )

    // Get accommodation from destination stop (stop_order = 2 or last stop)
    const destStop = stops.find((s) => s.stop_order === 2) || stops[stops.length - 1]
    const accommodation = destStop?.accommodations?.[0]

    // Parse city names from trip title (e.g., "Mumbai → Delhi")
    const [fromCity, toCity] = trip.title.includes("→")
        ? trip.title.split("→").map((s) => s.trim())
        : [trip.title, ""]

    // Duration in nights
    const startDate = new Date(trip.start_date + "T00:00:00")
    const endDate = new Date(trip.end_date + "T00:00:00")
    const nights = Math.round(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    // Active day for scrolling
    const [activeDay, setActiveDay] = useState(1)

    // Track scroll to highlight day nav
    useEffect(() => {
        const handler = () => {
            const sections = document.querySelectorAll("[data-day]")
            let current = 1
            sections.forEach((section) => {
                const rect = section.getBoundingClientRect()
                if (rect.top <= 200) {
                    current = parseInt(section.getAttribute("data-day") || "1")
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
            {/* ── HERO SECTION ──────────────────────────────────────────── */}
            <section className="relative overflow-hidden border-b border-steel/10">
                {/* Speed lines background */}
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

                {/* Content */}
                <div className="relative px-6 md:px-12 pt-8 pb-12">
                    {/* Back link */}
                    <Link
                        href="/trips"
                        className="inline-flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel
                       hover:text-white-smoke transition-colors duration-200 mb-8 group"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                        All Trips
                    </Link>

                    {/* Title Block */}
                    <ScrollReveal>
                        <div className="flex items-baseline gap-3 mb-2">
                            <div className="w-6 h-[3px] bg-racing-red flex-shrink-0" />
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

                    {/* Stats Bar */}
                    <ScrollReveal delay={200}>
                        <div className="flex flex-wrap gap-6 mt-8 pt-6 border-t border-steel/10">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-racing-red" />
                                <div>
                                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">
                                        Dates
                                    </p>
                                    <p className="font-display text-sm font-bold text-white-smoke">
                                        {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Moon className="w-4 h-4 text-gold" />
                                <div>
                                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">
                                        Duration
                                    </p>
                                    <p className="font-display text-sm font-bold text-white-smoke">
                                        {nights} Night{nights !== 1 ? "s" : ""} / {nights + 1} Days
                                    </p>
                                </div>
                            </div>
                            {plan && (
                                <div className="flex items-center gap-2">
                                    <IndianRupee className="w-4 h-4 text-emerald-400" />
                                    <div>
                                        <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">
                                            Est. Cost
                                        </p>
                                        <p className="font-display text-sm font-bold text-white-smoke">
                                            {formatCurrency(plan.total_estimated_cost)}
                                        </p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-violet-400" />
                                <div>
                                    <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel">
                                        Destinations
                                    </p>
                                    <p className="font-display text-sm font-bold text-white-smoke">
                                        {stops.map((s) => s.city_name).join(", ")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>

                {/* Gradient bottom */}
                <div className="h-[3px] w-full bg-gradient-to-r from-racing-red via-gold to-racing-red" />
            </section>

            {/* ── STICKY DAY NAVIGATION ─────────────────────────────────── */}
            <nav className="sticky top-0 z-40 bg-carbon/90 backdrop-blur-xl border-b border-steel/10">
                <div className="px-6 md:px-12 flex items-center gap-1 overflow-x-auto py-3 no-scrollbar">
                    {allDays.map((day) => (
                        <button
                            key={day.day_number}
                            onClick={() => scrollToDay(day.day_number)}
                            className={`flex-shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase
                         transition-all duration-300 border ${activeDay === day.day_number
                                    ? "border-racing-red bg-racing-red/10 text-racing-red"
                                    : "border-transparent text-steel hover:text-white-smoke hover:border-steel/20"
                                }`}
                        >
                            Day {day.day_number}
                        </button>
                    ))}

                    {accommodation && (
                        <button
                            onClick={() =>
                                document
                                    .getElementById("accommodation")
                                    ?.scrollIntoView({ behavior: "smooth" })
                            }
                            className="flex-shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase
                         text-steel hover:text-gold border border-transparent hover:border-gold/20 transition-all duration-300"
                        >
                            <Hotel className="w-3 h-3 inline mr-1" />
                            Stay
                        </button>
                    )}
                    {segments.length > 0 && (
                        <button
                            onClick={() =>
                                document
                                    .getElementById("flights")
                                    ?.scrollIntoView({ behavior: "smooth" })
                            }
                            className="flex-shrink-0 px-4 py-2 font-display text-[10px] font-bold tracking-[0.2em] uppercase
                         text-steel hover:text-racing-red border border-transparent hover:border-racing-red/20 transition-all duration-300"
                        >
                            <Plane className="w-3 h-3 inline mr-1" />
                            Flights
                        </button>
                    )}
                </div>
            </nav>

            {/* ── DAY-BY-DAY TIMELINE ──────────────────────────────────── */}
            <div className="px-6 md:px-12 py-12 max-w-5xl">
                {allDays.map((day, dayIdx) => {
                    const activities = day.activities || []

                    return (
                        <section
                            key={day.id}
                            data-day={day.day_number}
                            className="mb-16 scroll-mt-20"
                        >
                            {/* Day Header */}
                            <ScrollReveal>
                                <div className="flex items-center gap-4 mb-8">
                                    {/* Day number badge */}
                                    <div className="relative flex-shrink-0">
                                        <div className="w-14 h-14 bg-carbon-mid border-2 border-racing-red/40 flex items-center justify-center">
                                            <span className="font-display text-xl font-black text-racing-red">
                                                {String(day.day_number).padStart(2, "0")}
                                            </span>
                                        </div>
                                        {/* Connector line */}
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

                                    {/* Activity count */}
                                    <span className="font-display text-[9px] font-bold tracking-[0.2em] uppercase text-steel/60 flex-shrink-0">
                                        {activities.length} Events
                                    </span>
                                </div>
                            </ScrollReveal>

                            {/* Events Timeline */}
                            <div className="relative ml-7 pl-8 border-l-2 border-steel/10">
                                {activities.map((activity, actIdx) => {
                                    const accent = getEventAccent(activity.type)

                                    return (
                                        <ScrollReveal
                                            key={activity.id}
                                            delay={actIdx * 80}
                                            className="mb-4 last:mb-0"
                                        >
                                            <div
                                                onContextMenu={(e) => handleContextMenu(e, activity.id)}
                                                className={`group relative ${accent.bg} border ${accent.border} ${accent.glow}
                                   p-5 transition-all duration-400 cursor-pointer`}
                                            >
                                                {/* Timeline dot */}
                                                <div
                                                    className={`absolute -left-[calc(2rem+5px)] top-6 w-2.5 h-2.5 ${accent.dot}
                                     transition-transform duration-300 group-hover:scale-150`}
                                                />

                                                {/* Connector line to dot */}
                                                <div className="absolute -left-8 top-[26px] w-[22px] h-[1px] bg-steel/20" />

                                                {/* Header row */}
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

                                                {/* Time & Category row */}
                                                <div className="flex items-center justify-between gap-2 mb-2">
                                                    {(activity.start_time || activity.end_time) ? (
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="w-3 h-3 text-steel/60" />
                                                            <span className="font-display text-[10px] font-semibold tracking-[0.15em] uppercase text-steel">
                                                                {formatTime(activity.start_time)}
                                                                {activity.end_time && ` — ${formatTime(activity.end_time)}`}
                                                            </span>
                                                        </div>
                                                    ) : <div />}
                                                    <span className={`font-display text-[8px] font-bold tracking-[0.2em] uppercase ${accent.icon} opacity-60`}>
                                                        {activity.type.replace(/_/g, " ")}
                                                    </span>
                                                </div>

                                                {/* Notes */}
                                                {activity.notes && (
                                                    <p className="text-xs text-steel-light leading-relaxed mt-1">
                                                        {activity.notes}
                                                    </p>
                                                )}

                                                {/* Text Prompt Section for Mode 2 */}
                                                {Number(mode) === 2 && promptingItemId === activity.id && (
                                                    <div className="mt-4 pt-4 border-t border-steel/20 animate-in fade-in slide-in-from-top-2 duration-300">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="w-1.5 h-1.5 bg-racing-red rounded-full" />
                                                            <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase text-white-smoke">
                                                                Add Instruction
                                                            </span>
                                                        </div>
                                                        <textarea
                                                            autoFocus
                                                            placeholder="Type your instruction here..."
                                                            value={proposalText}
                                                            onChange={(e) => setProposalText(e.target.value)}
                                                            className="w-full bg-carbon border border-steel/30 text-white-smoke font-body text-sm px-3 py-2 outline-none focus:border-racing-red/50 transition-colors min-h-[80px] resize-none"
                                                            onClick={(e) => e.stopPropagation()}
                                                            disabled={isSubmitting}
                                                        />
                                                        <div className="flex justify-end mt-2">
                                                            <button
                                                                className="px-4 py-1.5 bg-racing-red text-white-smoke font-display text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-red-dim transition-colors disabled:opacity-50 flex items-center gap-2"
                                                                disabled={isSubmitting || !proposalText.trim()}
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleSubmitProposal(activity.id, "activity", activity)
                                                                }}
                                                            >
                                                                {isSubmitting ? (
                                                                    <>
                                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                                        Updating...
                                                                    </>
                                                                ) : (
                                                                    "Update Card"
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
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

            {/* ── ACCOMMODATION SECTION ─────────────────────────────────── */}
            {
                accommodation && (
                    <section
                        id="accommodation"
                        className="px-6 md:px-12 py-16 border-t border-steel/10 scroll-mt-16"
                    >
                        <ScrollReveal>
                            <div className="max-w-5xl">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-6 h-[3px] bg-gold flex-shrink-0" />
                                    <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                                        Accommodation
                                    </span>
                                </div>

                                <div
                                    onContextMenu={(e) => handleContextMenu(e, accommodation.id)}
                                    className="relative bg-gradient-to-br from-carbon-mid to-carbon border border-gold/20 overflow-hidden
                            hover:border-gold/40 transition-all duration-500
                            hover:shadow-[0_0_60px_rgba(212,175,55,0.08)] group cursor-pointer"
                                >
                                    <Hotel className="absolute -right-10 -top-10 w-40 h-40 text-gold/5 pointer-events-none group-hover:scale-105 transition-transform duration-700" />
                                    {/* Gold top bar */}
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
                                                                className={`w-3.5 h-3.5 ${i < Math.round(accommodation.rating!)
                                                                    ? "text-gold fill-gold"
                                                                    : "text-steel/30"
                                                                    }`}
                                                            />
                                                        ))}
                                                        <span className="font-display text-xs font-bold text-gold ml-1">
                                                            {accommodation.rating}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-right">
                                                <p className="font-display text-4xl font-black text-gold tracking-tight">
                                                    {formatCurrency(accommodation.cost_per_night)}
                                                </p>
                                                <p className="font-display text-[9px] font-semibold tracking-[0.25em] uppercase text-steel mt-1">
                                                    Per Night
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-steel/10">
                                            <div>
                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                    Check-In
                                                </p>
                                                <p className="font-display text-sm font-bold text-white-smoke">
                                                    {formatDate(accommodation.check_in)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                    Check-Out
                                                </p>
                                                <p className="font-display text-sm font-bold text-white-smoke">
                                                    {formatDate(accommodation.check_out)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                    Nights
                                                </p>
                                                <p className="font-display text-sm font-bold text-white-smoke">
                                                    {nights}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                    Total
                                                </p>
                                                <p className="font-display text-sm font-bold text-gold">
                                                    {formatCurrency(accommodation.total_cost)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Text Prompt Section for Mode 2 */}
                                        {Number(mode) === 2 && promptingItemId === accommodation.id && (
                                            <div className="mt-8 pt-8 border-t border-steel/20 animate-in fade-in slide-in-from-top-2 duration-300">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <div className="w-2 h-2 bg-gold rounded-full" />
                                                    <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase text-white-smoke">
                                                        Accommodation Instruction
                                                    </span>
                                                </div>
                                                <textarea
                                                    autoFocus
                                                    placeholder="Type your instruction for this stay..."
                                                    value={proposalText}
                                                    onChange={(e) => setProposalText(e.target.value)}
                                                    className="w-full bg-carbon border border-steel/30 text-white-smoke font-body text-sm px-4 py-3 outline-none focus:border-gold/50 transition-colors min-h-[100px] resize-none"
                                                    onClick={(e) => e.stopPropagation()}
                                                    disabled={isSubmitting}
                                                />
                                                <div className="flex justify-end mt-3">
                                                    <button
                                                        className="px-6 py-2 bg-gold text-carbon font-display text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-gold-dim transition-colors disabled:opacity-50 flex items-center gap-2"
                                                        disabled={isSubmitting || !proposalText.trim()}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleSubmitProposal(accommodation.id, "accommodation", accommodation)
                                                        }}
                                                    >
                                                        {isSubmitting ? (
                                                            <>
                                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                                Updating...
                                                            </>
                                                        ) : (
                                                            "Update Stay"
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </ScrollReveal>
                    </section>
                )
            }

            {/* ── FLIGHTS SECTION ───────────────────────────────────────── */}
            {
                segments.length > 0 && (
                    <section
                        id="flights"
                        className="px-6 md:px-12 py-16 border-t border-steel/10 scroll-mt-16"
                    >
                        <ScrollReveal>
                            <div className="max-w-5xl">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-6 h-[3px] bg-racing-red flex-shrink-0" />
                                    <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                                        Travel Segments
                                    </span>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    {segments.map((seg, idx) => {
                                        const fromStop = stops.find((s) => s.id === seg.from_stop_id)
                                        const toStop = stops.find((s) => s.id === seg.to_stop_id)

                                        return (
                                            <ScrollReveal key={seg.id} delay={idx * 150}>
                                                <div
                                                    onContextMenu={(e) => handleContextMenu(e, seg.id)}
                                                    className="bg-carbon-mid border border-racing-red/20 overflow-hidden
                                      hover:border-racing-red/40 transition-all duration-400
                                      hover:shadow-[0_0_30px_rgba(225,6,0,0.06)] cursor-pointer"
                                                >
                                                    <div className="h-[2px] w-full bg-racing-red" />
                                                    <div className="p-6">
                                                        {/* Route */}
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

                                                        {/* Provider */}
                                                        {seg.provider && (
                                                            <p className="font-display text-xs font-semibold uppercase tracking-wider text-steel mb-4">
                                                                {seg.provider}
                                                            </p>
                                                        )}

                                                        {/* Details grid */}
                                                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-steel/10">
                                                            <div>
                                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                                    Departure
                                                                </p>
                                                                <p className="font-display text-sm font-bold text-white-smoke">
                                                                    {formatTime(seg.departure_time)}
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                                    Duration
                                                                </p>
                                                                <p className="font-display text-sm font-bold text-white-smoke">
                                                                    {Math.floor(seg.duration_minutes / 60)}h{" "}
                                                                    {seg.duration_minutes % 60}m
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                                    Cost
                                                                </p>
                                                                <p className="font-display text-base font-black text-racing-red">
                                                                    {formatCurrency(seg.cost)}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* Text Prompt Section for Mode 2 */}
                                                        {Number(mode) === 2 && promptingItemId === seg.id && (
                                                            <div className="mt-4 pt-4 border-t border-steel/10 animate-in fade-in slide-in-from-top-2 duration-300">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <div className="w-1.5 h-1.5 bg-racing-red rounded-full" />
                                                                    <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase text-white-smoke">
                                                                        Travel Instruction
                                                                    </span>
                                                                </div>
                                                                <textarea
                                                                    autoFocus
                                                                    placeholder="Type your flight instruction..."
                                                                    value={proposalText}
                                                                    onChange={(e) => setProposalText(e.target.value)}
                                                                    className="w-full bg-carbon border border-steel/30 text-white-smoke font-body text-sm px-3 py-2 outline-none focus:border-racing-red/50 transition-colors min-h-[80px] resize-none"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    disabled={isSubmitting}
                                                                />
                                                                <div className="flex justify-end mt-2">
                                                                    <button
                                                                        className="px-4 py-1.5 bg-racing-red text-white-smoke font-display text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-red-dim transition-colors disabled:opacity-50 flex items-center gap-2"
                                                                        disabled={isSubmitting || !proposalText.trim()}
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            handleSubmitProposal(seg.id, "travel", {
                                                                                ...seg,
                                                                                from_city: fromStop?.city_name,
                                                                                to_city: toStop?.city_name
                                                                            })
                                                                        }}
                                                                    >
                                                                        {isSubmitting ? (
                                                                            <>
                                                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                                                Updating...
                                                                            </>
                                                                        ) : (
                                                                            "Update Travel"
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </ScrollReveal>
                                        )
                                    })}
                                </div>
                            </div>
                        </ScrollReveal>
                    </section>
                )
            }

            {/* ── COST SUMMARY FOOTER ───────────────────────────────────── */}
            {
                plan && (
                    <section className="relative px-6 md:px-12 py-20 border-t border-steel/10 bg-gradient-to-b from-carbon-light to-carbon overflow-hidden">
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-racing-red/5 to-transparent" />
                        </div>
                        <ScrollReveal>
                            <div className="max-w-5xl">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-6 h-[3px] bg-gold flex-shrink-0" />
                                    <span className="font-display text-[11px] font-semibold tracking-[0.25em] uppercase text-steel">
                                        Trip Summary
                                    </span>
                                </div>

                                <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
                                        <div>
                                            <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                Total Days
                                            </p>
                                            <p className="font-display text-4xl font-black text-white-smoke tracking-tight">
                                                {allDays.length}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                Activities
                                            </p>
                                            <p className="font-display text-4xl font-black text-white-smoke tracking-tight">
                                                {allDays.reduce(
                                                    (acc, d) => acc + (d.activities?.length || 0),
                                                    0
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                Flights
                                            </p>
                                            <p className="font-display text-4xl font-black text-white-smoke tracking-tight">
                                                {segments.length}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                                                Cities
                                            </p>
                                            <p className="font-display text-4xl font-black text-white-smoke tracking-tight">
                                                {stops.length}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel mb-1">
                                            Estimated Total
                                        </p>
                                        <p className="font-display text-4xl md:text-5xl font-black text-gold tracking-tight">
                                            {formatCurrency(plan.total_estimated_cost)}
                                        </p>
                                    </div>
                                </div>

                                {/* Action buttons */}
                                {mode !== 2 && <div className="flex items-center gap-4 mt-10 pt-8 border-t border-steel/10">
                                    <Link
                                        href={`/trips/${trip.id}`}
                                        className="flex items-center gap-2 px-6 py-3 bg-racing-red text-white-smoke border border-racing-red
                             font-display text-xs font-bold uppercase tracking-[0.2em]
                             hover:bg-red-dim transition-all duration-300"
                                    >
                                        Open Workspace
                                    </Link>
                                    <Link
                                        href="/audio2text"
                                        className="flex items-center gap-2 px-6 py-3 border border-steel/20 bg-carbon-mid
                             font-display text-xs font-bold uppercase tracking-[0.2em] text-steel
                             hover:border-racing-red/40 hover:text-racing-red transition-all duration-300"
                                    >
                                        Plan Another Trip
                                    </Link>
                                </div>}
                            </div>
                        </ScrollReveal>
                    </section>
                )
            }

            {/* Bottom racing stripe */}
            <div className="h-[3px] w-full bg-gradient-to-r from-racing-red via-gold to-racing-red" />
        </div>
    )
}
