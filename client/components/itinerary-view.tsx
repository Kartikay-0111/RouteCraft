"use client"

import { useState } from "react"
import type { GeneratedTripPlan } from "@/lib/trip-plan-types"
import {
    MapPin, CalendarDays, Clock, IndianRupee, Users, Train, Bus, Car,
    Plane, Star, ChevronDown, ChevronUp, Bed, Activity, Tag
} from "lucide-react"

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
        weekday: "short", month: "short", day: "numeric",
    })
}

function formatTime(timeStr: string) {
    const [h, m] = timeStr.split(":")
    const hour = parseInt(h)
    const ampm = hour >= 12 ? "PM" : "AM"
    const h12 = hour % 12 || 12
    return `${h12}:${m} ${ampm}`
}

function formatDuration(minutes: number) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h === 0) return `${m}m`
    if (m === 0) return `${h}h`
    return `${h}h ${m}m`
}

function TransportIcon({ type }: { type: string }) {
    const cls = "w-4 h-4"
    switch (type) {
        case "train": return <Train className={cls} />
        case "bus": return <Bus className={cls} />
        case "car": return <Car className={cls} />
        case "flight": return <Plane className={cls} />
        default: return <MapPin className={cls} />
    }
}

function StarRating({ rating }: { rating: number }) {
    const full = Math.floor(rating)
    const half = rating - full >= 0.5
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    className={`w-3 h-3 ${i < full
                            ? "fill-gold text-gold"
                            : i === full && half
                                ? "fill-gold/50 text-gold"
                                : "text-steel/30"
                        }`}
                />
            ))}
            <span className="ml-1 text-[10px] text-steel font-display tracking-wider">{rating.toFixed(1)}</span>
        </div>
    )
}

function DayCard({
    day,
    cityName,
    activities,
}: {
    day: { id: string; day_number: number; date: string }
    cityName: string
    activities: GeneratedTripPlan["activities"]
}) {
    const [open, setOpen] = useState(true)
    const dayActivities = activities.filter((a) => a.itinerary_day_id === day.id)

    return (
        <div className="border border-steel/15 bg-carbon-light overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-carbon-mid transition-colors duration-200"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center border border-racing-red/40 bg-racing-red/10">
                        <span className="font-display text-sm font-black text-racing-red">
                            D{day.day_number}
                        </span>
                    </div>
                    <div className="text-left">
                        <p className="font-display text-xs font-semibold tracking-[0.15em] uppercase text-white-smoke">
                            {formatDate(day.date)}
                        </p>
                        <p className="text-[10px] text-steel font-display tracking-[0.2em] uppercase">
                            {cityName}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-display text-[10px] tracking-[0.2em] uppercase text-steel">
                        {dayActivities.length} {dayActivities.length === 1 ? "activity" : "activities"}
                    </span>
                    {open ? <ChevronUp className="w-4 h-4 text-steel" /> : <ChevronDown className="w-4 h-4 text-steel" />}
                </div>
            </button>

            {open && dayActivities.length > 0 && (
                <div className="border-t border-steel/10">
                    {dayActivities.map((act, i) => (
                        <div
                            key={i}
                            className="flex items-start gap-4 px-5 py-4 border-b border-steel/5 last:border-b-0 hover:bg-carbon-mid/50 transition-colors"
                        >
                            {/* Time column */}
                            <div className="flex-shrink-0 w-20 text-right">
                                <p className="font-display text-xs font-semibold text-gold tracking-wider">
                                    {formatTime(act.start_time)}
                                </p>
                                <p className="text-[10px] text-steel">
                                    {formatTime(act.end_time)}
                                </p>
                            </div>

                            {/* Divider */}
                            <div className="flex flex-col items-center pt-1">
                                <div className="w-2 h-2 bg-racing-red" />
                                <div className="w-px flex-1 bg-steel/20 min-h-[24px]" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="font-display text-sm font-bold uppercase tracking-wide text-white-smoke">
                                    {act.name}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 border border-gold/25 bg-gold/5 font-display text-[9px] font-semibold tracking-[0.2em] uppercase text-gold">
                                        <Tag className="w-2.5 h-2.5" />
                                        {act.category}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[10px] text-steel">
                                        <Clock className="w-3 h-3" />
                                        {formatDuration(act.estimated_duration_minutes)}
                                    </span>
                                    {act.estimated_cost > 0 && (
                                        <span className="inline-flex items-center gap-0.5 text-[10px] text-steel">
                                            <IndianRupee className="w-3 h-3" />
                                            {act.estimated_cost.toLocaleString("en-IN")}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {open && dayActivities.length === 0 && (
                <div className="px-5 py-6 border-t border-steel/10 text-center">
                    <p className="font-display text-xs tracking-[0.15em] uppercase text-steel/50">
                        Free Day — No Activities Planned
                    </p>
                </div>
            )}
        </div>
    )
}

export default function ItineraryView({ data }: { data: GeneratedTripPlan }) {
    const { trip, plan, plan_stops, travel_segments, accommodations, itinerary_days, activities, profiles, trip_members } = data

    const sortedStops = [...plan_stops].sort((a, b) => a.stop_order - b.stop_order)

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* ── TRIP HEADER ── */}
            <div>
                <p className="eyebrow">Generated Itinerary</p>
                <h1 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white-smoke leading-none">
                    {trip.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 mt-3">
                    <span className="flex items-center gap-1.5 text-sm text-steel-light">
                        <CalendarDays className="w-4 h-4" />
                        {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                    </span>
                    <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase px-2 py-0.5 border border-gold/30 text-gold bg-gold/5">
                        {trip.status}
                    </span>
                </div>

                {/* Members */}
                <div className="flex items-center gap-3 mt-4">
                    <Users className="w-4 h-4 text-steel" />
                    <div className="flex items-center gap-2">
                        {trip_members.map((member, i) => {
                            const profile = profiles.find((p) => p.id === member.user_id)
                            return (
                                <div key={i} className="flex items-center gap-1.5">
                                    <div className="w-6 h-6 bg-racing-red/20 border border-racing-red/40 flex items-center justify-center">
                                        <span className="font-display text-[9px] font-bold text-racing-red">
                                            {profile?.full_name?.charAt(0) || "?"}
                                        </span>
                                    </div>
                                    <span className="font-display text-[10px] tracking-[0.1em] uppercase text-steel-light">
                                        {profile?.full_name}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* ── STATS BAR ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-steel/10">
                {[
                    {
                        label: "Total Cost",
                        value: `₹${plan.total_estimated_cost.toLocaleString("en-IN")}`,
                        icon: <IndianRupee className="w-4 h-4" />,
                        accent: "text-gold",
                    },
                    {
                        label: "Travel Time",
                        value: formatDuration(plan.total_travel_time_minutes),
                        icon: <Clock className="w-4 h-4" />,
                        accent: "text-racing-red",
                    },
                    {
                        label: "Stops",
                        value: String(plan_stops.length),
                        icon: <MapPin className="w-4 h-4" />,
                        accent: "text-white-smoke",
                    },
                    {
                        label: "Days",
                        value: String(itinerary_days.length),
                        icon: <CalendarDays className="w-4 h-4" />,
                        accent: "text-white-smoke",
                    },
                ].map((stat, i) => (
                    <div key={i} className="bg-carbon-light px-5 py-4">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-steel">{stat.icon}</span>
                            <span className="font-display text-[9px] font-semibold tracking-[0.25em] uppercase text-steel">
                                {stat.label}
                            </span>
                        </div>
                        <p className={`font-display text-xl font-black tracking-tight ${stat.accent}`}>
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* ── ROUTE TIMELINE ── */}
            <div>
                <p className="eyebrow">Route</p>
                <div className="space-y-0">
                    {sortedStops.map((stop, i) => {
                        const segment = travel_segments.find((s) => s.from_stop_id === stop.id)
                        const accommodation = accommodations.find((a) => a.stop_id === stop.id)

                        return (
                            <div key={stop.id}>
                                {/* Stop node */}
                                <div className="flex items-start gap-4">
                                    {/* Timeline dot & line */}
                                    <div className="flex flex-col items-center flex-shrink-0">
                                        <div className={`w-4 h-4 border-2 ${i === 0 ? "border-racing-red bg-racing-red" : "border-racing-red bg-carbon"
                                            }`} />
                                        {(segment || i < sortedStops.length - 1) && (
                                            <div className="w-px flex-1 bg-steel/20 min-h-[60px]" />
                                        )}
                                    </div>

                                    {/* Stop content */}
                                    <div className="flex-1 pb-2">
                                        <h3 className="font-display text-lg font-extrabold uppercase tracking-wide text-white-smoke">
                                            {stop.city_name}
                                        </h3>
                                        <p className="text-xs text-steel-light mt-0.5">
                                            {formatDate(stop.arrival_date)} → {formatDate(stop.departure_date)}
                                        </p>

                                        {/* Accommodation */}
                                        {accommodation && (
                                            <div className="mt-3 border border-steel/10 bg-carbon-mid p-4 flex items-start gap-3">
                                                <Bed className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="font-display text-xs font-bold uppercase tracking-wide text-white-smoke">
                                                        {accommodation.name}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-3 mt-1">
                                                        <span className="text-[10px] text-steel font-display tracking-wider uppercase">
                                                            {accommodation.room_type}
                                                        </span>
                                                        <span className="text-[10px] text-gold font-display font-semibold">
                                                            ₹{accommodation.cost_per_night.toLocaleString("en-IN")}/night
                                                        </span>
                                                        <StarRating rating={accommodation.rating} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Travel segment */}
                                {segment && (
                                    <div className="flex items-start gap-4">
                                        <div className="flex flex-col items-center flex-shrink-0">
                                            <div className="w-px flex-1 bg-steel/20 min-h-[20px]" />
                                        </div>
                                        <div className="flex-1 my-2 ml-2 border border-dashed border-steel/20 bg-carbon-mid/50 px-4 py-3 flex items-center gap-4">
                                            <div className="flex items-center gap-2 text-racing-red">
                                                <TransportIcon type={segment.type} />
                                                <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase">
                                                    {segment.type}
                                                </span>
                                            </div>
                                            <div className="h-4 w-px bg-steel/20" />
                                            <span className="flex items-center gap-1 text-[10px] text-steel">
                                                <Clock className="w-3 h-3" />
                                                {formatDuration(segment.duration_minutes)}
                                            </span>
                                            <span className="flex items-center gap-0.5 text-[10px] text-gold font-semibold">
                                                <IndianRupee className="w-3 h-3" />
                                                {segment.cost.toLocaleString("en-IN")}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* ── DAY-BY-DAY ITINERARY ── */}
            <div>
                <p className="eyebrow">Day-by-Day</p>
                <div className="space-y-3">
                    {itinerary_days
                        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                        .map((day) => {
                            const stop = plan_stops.find((s) => s.id === day.stop_id)
                            return (
                                <DayCard
                                    key={day.id}
                                    day={day}
                                    cityName={stop?.city_name || "Unknown"}
                                    activities={activities}
                                />
                            )
                        })}
                </div>
            </div>

            {/* ── COST BREAKDOWN ── */}
            <div>
                <p className="eyebrow">Cost Breakdown</p>
                <div className="border border-steel/15 bg-carbon-light overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-steel/15">
                                <th className="text-left px-5 py-3 font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel">
                                    Item
                                </th>
                                <th className="text-right px-5 py-3 font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel">
                                    Amount
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {accommodations.map((acc, i) => (
                                <tr key={`acc-${i}`} className="border-b border-steel/5 hover:bg-carbon-mid/30 transition-colors">
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-2">
                                            <Bed className="w-3.5 h-3.5 text-steel" />
                                            <span className="text-sm text-white-smoke">{acc.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-right font-display text-sm font-semibold text-gold">
                                        ₹{acc.total_cost.toLocaleString("en-IN")}
                                    </td>
                                </tr>
                            ))}
                            {travel_segments.map((seg, i) => {
                                const from = plan_stops.find((s) => s.id === seg.from_stop_id)
                                const to = plan_stops.find((s) => s.id === seg.to_stop_id)
                                return (
                                    <tr key={`seg-${i}`} className="border-b border-steel/5 hover:bg-carbon-mid/30 transition-colors">
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-2">
                                                <TransportIcon type={seg.type} />
                                                <span className="text-sm text-white-smoke">
                                                    {from?.city_name} → {to?.city_name} ({seg.type})
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-right font-display text-sm font-semibold text-gold">
                                            ₹{seg.cost.toLocaleString("en-IN")}
                                        </td>
                                    </tr>
                                )
                            })}
                            {activities.filter((a) => a.estimated_cost > 0).map((act, i) => (
                                <tr key={`act-${i}`} className="border-b border-steel/5 hover:bg-carbon-mid/30 transition-colors">
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-2">
                                            <Activity className="w-3.5 h-3.5 text-steel" />
                                            <span className="text-sm text-white-smoke">{act.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-right font-display text-sm font-semibold text-gold">
                                        ₹{act.estimated_cost.toLocaleString("en-IN")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t border-racing-red/30">
                                <td className="px-5 py-4 font-display text-sm font-bold uppercase tracking-wider text-white-smoke">
                                    Total Estimated
                                </td>
                                <td className="px-5 py-4 text-right font-display text-lg font-black text-racing-red">
                                    ₹{plan.total_estimated_cost.toLocaleString("en-IN")}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    )
}
