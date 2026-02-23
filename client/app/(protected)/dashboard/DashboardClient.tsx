"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"
import { PlaneTakeoff, MapPin, GitPullRequest, ArrowRight } from "lucide-react"
import Link from "next/link"

// ── MOCK DATA FOR TRIP PLANNER ──
const travelDaysData = [
  { month: "Jan", days: 0 },
  { month: "Feb", days: 4 },
  { month: "Mar", days: 12 }, // e.g., Golden Triangle Trip
  { month: "Apr", days: 0 },
  { month: "May", days: 7 },
  { month: "Jun", days: 14 },
]

const budgetData = [
  { month: "Jan", budget: 0 },
  { month: "Feb", budget: 1200 },
  { month: "Mar", budget: 4500 },
  { month: "Apr", budget: 0 },
  { month: "May", budget: 2800 },
  { month: "Jun", budget: 6200 },
]

const upcomingTrips = [
  { id: "trip-1", title: "Golden Triangle Trip", dates: "Mar 10 - Mar 13", status: "Planning", role: "Planner" },
  { id: "trip-2", title: "Goa Weekend Getaway", dates: "May 15 - May 18", status: "Finalized", role: "Member" },
]

export default function DashboardClient({ email }: { email: string }) {
  const userName = email?.split("@")[0] || "Traveler"

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-screen-2xl mx-auto">
      {/* ── Header ── */}
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white-smoke">
          Command Center
        </h1>
        <p className="font-body text-sm text-steel mt-2">
          Welcome back, <span className="text-white-smoke font-medium">{userName}</span>. Here is your travel telemetry.
        </p>
      </div>

      <div className="h-[3px] w-12 bg-gold" />

      {/* ── Stat Cards ── */}
      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            label: "Active Trips",
            value: "3",
            delta: "1 departing within 30 days",
            icon: PlaneTakeoff,
            color: "text-green-400"
          },
          {
            label: "Pending Proposals",
            value: "5",
            delta: "Requires your approval",
            icon: GitPullRequest,
            color: "text-gold"
          },
          {
            label: "Destinations",
            value: "12",
            delta: "Across 4 countries this year",
            icon: MapPin,
            color: "text-steel-light"
          },
        ].map((stat) => (
          <Card
            key={stat.label}
            className="rounded-none bg-carbon-mid border-steel/15 shadow-none overflow-hidden relative transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-racing-red/40 before:absolute before:top-0 before:left-0 before:w-full before:h-0.5 before:bg-racing-red before:scale-x-0 before:origin-left before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-x-100 group"
          >
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="font-display text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-steel">
                {stat.label}
              </CardTitle>
              <stat.icon className="w-4 h-4 text-steel/40 group-hover:text-racing-red transition-colors duration-300" />
            </CardHeader>
            <CardContent>
              <p className="font-display text-4xl font-black text-white-smoke leading-none">
                {stat.value}
              </p>
              <p className={`font-display text-[10px] font-semibold tracking-widest uppercase mt-3 ${stat.color}`}>
                {stat.delta}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Charts ── */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Travel Days Bar Chart */}
        <Card className="rounded-none bg-carbon-mid border-steel/15 shadow-none">
          <CardHeader>
            <CardTitle className="font-display text-sm font-extrabold uppercase tracking-widest text-white-smoke">
              Days on the Road
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ChartContainer
              config={{
                days: {
                  label: "Travel Days",
                  color: "#E10600", // racing-red
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={travelDaysData}>
                  <CartesianGrid vertical={false} stroke="rgba(108,117,125,0.1)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#6C757D", fontSize: 11, fontFamily: "Barlow Condensed" }} tickFormatter={(val) => val.toUpperCase()} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6C757D", fontSize: 11, fontFamily: "Barlow Condensed" }} dx={-10} />
                  <ChartTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTooltipContent />} />
                  <Bar dataKey="days" fill="#E10600" radius={0} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Budget Line Chart */}
        <Card className="rounded-none bg-carbon-mid border-steel/15 shadow-none">
          <CardHeader>
            <CardTitle className="font-display text-sm font-extrabold uppercase tracking-widest text-white-smoke">
              Estimated Expenditures ($)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ChartContainer
              config={{
                budget: {
                  label: "Budget",
                  color: "#D4AF37", // gold
                },
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={budgetData}>
                  <CartesianGrid vertical={false} stroke="rgba(108,117,125,0.1)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#6C757D", fontSize: 11, fontFamily: "Barlow Condensed" }} tickFormatter={(val) => val.toUpperCase()} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6C757D", fontSize: 11, fontFamily: "Barlow Condensed" }} dx={-10} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="step"
                    dataKey="budget"
                    stroke="#D4AF37"
                    strokeWidth={2}
                    dot={{ fill: "#111111", stroke: "#D4AF37", strokeWidth: 2, r: 4 }}
                    activeDot={{ fill: "#D4AF37", stroke: "#111111", strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── Active Workspaces (Recent Trips) ── */}
      <div>
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-steel mb-4 flex items-center gap-2">
          Active Workspaces
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcomingTrips.map((trip) => (
            <Link href={`/trips/${trip.id}`} key={trip.id} className="block group">
              <div className="p-5 border border-steel/15 bg-carbon-light transition-colors duration-300 hover:bg-carbon-mid hover:border-steel/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-steel/5 to-transparent pointer-events-none group-hover:from-racing-red/10 transition-colors duration-500" />

                <div className="flex justify-between items-start mb-4">
                  <span className={`px-2 py-1 text-[9px] font-display font-bold uppercase tracking-widest border ${trip.status === 'Planning' ? 'border-racing-red text-racing-red bg-racing-red/5' : 'border-gold text-gold bg-gold/5'
                    }`}>
                    {trip.status}
                  </span>
                  <span className="text-[10px] font-display font-semibold uppercase tracking-widest text-steel/60">
                    Role: {trip.role}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold uppercase text-white-smoke mb-1 group-hover:text-racing-red transition-colors duration-300">
                  {trip.title}
                </h3>
                <p className="text-xs text-steel flex items-center justify-between">
                  {trip.dates}
                  <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-racing-red" />
                </p>
              </div>
            </Link>
          ))}

          {/* Create New Trip Button inline with cards */}
          <Link href="/audio2text" className="block group">
            <div className="h-full min-h-[140px] p-5 border border-dashed border-steel/20 bg-transparent flex flex-col items-center justify-center transition-all duration-300 hover:border-racing-red/40 hover:bg-racing-red/5">
              <div className="w-8 h-8 rounded-full border border-steel/30 flex items-center justify-center mb-2 group-hover:border-racing-red group-hover:bg-racing-red transition-all duration-300">
                <span className="text-steel group-hover:text-white-smoke text-lg leading-none">+</span>
              </div>
              <span className="font-display text-xs font-bold uppercase tracking-widest text-steel group-hover:text-racing-red transition-colors duration-300">
                Plan New Trip
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}