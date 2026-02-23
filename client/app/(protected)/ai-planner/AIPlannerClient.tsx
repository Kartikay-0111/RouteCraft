"use client"

import React, { useState } from "react"
import {
    Users,
    Plus,
    Compass,
    AlertTriangle,
    CheckCircle2,
    Brain,
    Zap,
    Target,
    MapPin,
    Trash2,
    Briefcase,
    Activity,
    Heart,
    Download,
    Clock,
    DollarSign,
    ListChecks,
    Repeat,
    ChevronRight
} from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { useEffect } from "react"

/* ---------------- DATA & TYPES ---------------- */

interface Traveler {
    id: string
    name: string
    age: number
    energy: "low" | "medium" | "high" | "extreme"
    interest: "culture" | "adventure" | "food" | "relax" | "photography" | "nightlife"
}

interface ActivityItem {
    name: string
    interest: Traveler["interest"]
    energy: Traveler["energy"]
    intensity: number // 1-10
    ageSuitability: { min: number; max: number }
    description: string
    duration: string
    costLevel: number
    steps: string[]
    alternatives: string[]
}

const ACTIVITIES: ActivityItem[] = [
    {
        name: "City Museum",
        interest: "culture",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 5, max: 95 },
        description: "A deep dive into local history and art within a climate-controlled environment.",
        duration: "2-3 Hours",
        costLevel: 2,
        steps: ["Purchase tickets at main gate", "Start from the Antiquities wing", "Visit the modern art cafe for a break"],
        alternatives: ["Art Gallery", "Historical Library"]
    },
    {
        name: "Street Food Tour",
        interest: "food",
        energy: "medium",
        intensity: 4,
        ageSuitability: { min: 10, max: 70 },
        description: "Explore the city's hidden culinary gems with a local guide.",
        duration: "3-4 Hours",
        costLevel: 3,
        steps: ["Meet guide at Central Square", "Sample 5 authentic local dishes", "Learn about spice history"],
        alternatives: ["Night Market", "Cooking Class"]
    },
    {
        name: "Beach Relaxation",
        interest: "relax",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 0, max: 100 },
        description: "A calm day soaking up the sun with gentle waves.",
        duration: "Flexible",
        costLevel: 1,
        steps: ["Secure a shaded sunbed", "Apply reef-safe sunscreen", "Enjoy a refreshing coconut water"],
        alternatives: ["Botanical Garden", "Luxury Spa"]
    },
    {
        name: "Trekking Adventure",
        interest: "adventure",
        energy: "high",
        intensity: 8,
        ageSuitability: { min: 15, max: 50 },
        description: "Challenging hike through rugged terrain with scenic summit views.",
        duration: "5-6 Hours",
        costLevel: 2,
        steps: ["Check weather conditions", "Carry 2L of water", "Follow the marked red trail"],
        alternatives: ["Mountain Biking", "Rock Climbing"]
    },
    {
        name: "Night Market",
        interest: "food",
        energy: "medium",
        intensity: 5,
        ageSuitability: { min: 12, max: 65 },
        description: "Vibrant evening market with crafts, street food, and local music.",
        duration: "2-3 Hours",
        costLevel: 2,
        steps: ["Bring local currency", "Try the signature night skewers", "Bargain at the textile stalls"],
        alternatives: ["Street Food Tour", "Jazz Lounge"]
    },
    {
        name: "Art Gallery",
        interest: "culture",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 5, max: 95 },
        description: "Contemporary exhibitions showcasing regional artists.",
        duration: "1-2 Hours",
        costLevel: 2,
        steps: ["Check for visiting exhibitions", "Join the 4PM curator walk", "Visit the gift shop for prints"],
        alternatives: ["City Museum", "Photography Class"]
    },
    {
        name: "Scuba Diving",
        interest: "adventure",
        energy: "extreme",
        intensity: 10,
        ageSuitability: { min: 18, max: 45 },
        description: "Underwater exploration of coral reefs and marine life.",
        duration: "4 Hours",
        costLevel: 5,
        steps: ["Complete safety briefing", "Check oxygen equipment", "Descend with a certified buddy"],
        alternatives: ["Skydiving", "Deep Sea Fishing"]
    },
    {
        name: "Luxury Spa",
        interest: "relax",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 18, max: 80 },
        description: "Premium wellness treatments including massages and hydrotherapy.",
        duration: "3 Hours",
        costLevel: 5,
        steps: ["Arrive 15m early", "Choose your essential oils", "Relax in the steam room post-massage"],
        alternatives: ["Beach Relaxation", "Tea Ceremony"]
    },
    {
        name: "Mountain Biking",
        interest: "adventure",
        energy: "extreme",
        intensity: 9,
        ageSuitability: { min: 16, max: 40 },
        description: "Fast-paced downhill trails for experienced riders.",
        duration: "4 Hours",
        costLevel: 4,
        steps: ["Inspect bike brakes and chain", "Wear full safety gear", "Start with the 'Green' warm-up run"],
        alternatives: ["Trekking Adventure", "Skydiving"]
    },
    {
        name: "Cooking Class",
        interest: "food",
        energy: "low",
        intensity: 3,
        ageSuitability: { min: 8, max: 85 },
        description: "Hands-on workshop learning to cook traditional three-course meals.",
        duration: "3 Hours",
        costLevel: 4,
        steps: ["Visit local market for ingredients", "Follow chef's preparation steps", "Enjoy the meal with the group"],
        alternatives: ["Vineyard Wine Tasting", "Street Food Tour"]
    },
    {
        name: "Skydiving",
        interest: "adventure",
        energy: "extreme",
        intensity: 10,
        ageSuitability: { min: 18, max: 40 },
        description: "Tandem jump from 13,000 feet for the ultimate adrenaline rush.",
        duration: "2 Hours",
        costLevel: 5,
        steps: ["Sign health waiver", "Secure harness with instructor", "Enjoy the 60-second freefall"],
        alternatives: ["Scuba Diving", "Mountain Biking"]
    },
    {
        name: "Historical Walking Tour",
        interest: "culture",
        energy: "medium",
        intensity: 3,
        ageSuitability: { min: 10, max: 80 },
        description: "Guided walk through the Old Town's architecture and stories.",
        duration: "2 Hours",
        costLevel: 2,
        steps: ["Wear comfortable shoes", "Listen to the 18th-century siege lore", "End at the Cathedral square"],
        alternatives: ["City Museum", "Tea Ceremony"]
    },
    {
        name: "Nightlife & Pub Crawl",
        interest: "nightlife",
        energy: "high",
        intensity: 7,
        ageSuitability: { min: 21, max: 45 },
        description: "Guided tour through the city's best bars and underground clubs.",
        duration: "5 Hours",
        costLevel: 4,
        steps: ["Gather at the first venue", "Receive welcome shots", "Dance until 2AM at the final club"],
        alternatives: ["Jazz Lounge", "Night Market"]
    },
    {
        name: "Vineyard Wine Tasting",
        interest: "food",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 21, max: 75 },
        description: "Scenic afternoon tasting five varieties of local wines.",
        duration: "3 Hours",
        costLevel: 4,
        steps: ["Walk through the aging cellars", "Note flavors of the reserve red", "Pair with local cheese platter"],
        alternatives: ["Cooking Class", "Gourmet Dinner Show"]
    },
    {
        name: "City Skyline Photography",
        interest: "photography",
        energy: "medium",
        intensity: 3,
        ageSuitability: { min: 10, max: 90 },
        description: "Workshop capturing the city's architectural gems at sunset.",
        duration: "2 Hours",
        costLevel: 2,
        steps: ["Set up tripod at North Pier", "Adjust for long exposure", "Capture the 'Blue Hour' sky"],
        alternatives: ["Art Gallery", "Wildlife Safari"]
    },
    {
        name: "Wildlife Safari",
        interest: "adventure",
        energy: "medium",
        intensity: 6,
        ageSuitability: { min: 5, max: 75 },
        description: "Guided jeep tour through natural reserves to spot local fauna.",
        duration: "4 Hours",
        costLevel: 4,
        steps: ["Pack binoculars", "Search for 'The Big Five'", "Listen to the guide's tracking tips"],
        alternatives: ["Glass Bottom Boat", "Historical Walking Tour"]
    },
    {
        name: "Glass Bottom Boat",
        interest: "adventure",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 3, max: 95 },
        description: "View coral reefs without getting wet.",
        duration: "1.5 Hours",
        costLevel: 3,
        steps: ["Board at the main pier", "Identify tropical fish species", "Listen to reef ecology talk"],
        alternatives: ["Sunset Catamaran", "Wildlife Safari"]
    },
    {
        name: "Scenic Train Journey",
        interest: "adventure",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 0, max: 100 },
        description: "Relaxing ride through mountain passes and coastal vistas.",
        duration: "4 Hours",
        costLevel: 3,
        steps: ["Reserve a window seat", "Enjoy the panoramic observation car", "Try the local snacks on board"],
        alternatives: ["Botanical Garden", "City Museum"]
    },
    {
        name: "Botanical Garden Walk",
        interest: "relax",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 0, max: 100 },
        description: "Gentle stroll through exotic plant collections and greenhouses.",
        duration: "2 Hours",
        costLevel: 1,
        steps: ["Visit the Orchid Pavilion", "Picnic by the lily ponds", "Explore the medicinal herb garden"],
        alternatives: ["Scenic Train Journey", "Tea Ceremony"]
    },
    {
        name: "Tea Ceremony Experience",
        interest: "culture",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 5, max: 100 },
        description: "Traditional meditative tea preparation and tasting session.",
        duration: "1 Hour",
        costLevel: 3,
        steps: ["Observe the master's technique", "Learn about tea leaf origins", "Sample three distinct blends"],
        alternatives: ["Historical Walking Tour", "Cooking Class"]
    },
    {
        name: "Sunset Catamaran Cruise",
        interest: "relax",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 5, max: 95 },
        description: "Evening sail with music and refreshments as the sun sets.",
        duration: "2 Hours",
        costLevel: 4,
        steps: ["Find a comfortable deck spot", "Enjoy the light appetizers", "Watch the horizon at 6:30 PM"],
        alternatives: ["Glass Bottom Boat", "Beach Relaxation"]
    },
    {
        name: "Gourmet Dinner Show",
        interest: "food",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 5, max: 100 },
        description: "Three-course dinner accompanied by theatrical performances.",
        duration: "3 Hours",
        costLevel: 5,
        steps: ["Take your assigned table", "Enjoy the introductory act", "Savor the chef's tasting menu"],
        alternatives: ["Night Market", "Vineyard Wine Tasting"]
    },
    {
        name: "Portrait Photography Class",
        interest: "photography",
        energy: "low",
        intensity: 2,
        ageSuitability: { min: 10, max: 95 },
        description: "Learn to capture human emotion through lighting and framing.",
        duration: "2 Hours",
        costLevel: 3,
        steps: ["Set up softbox lighting", "Practice with live models", "Review edits with the instructor"],
        alternatives: ["Art Gallery", "City Skyline Photography"]
    },
    {
        name: "Jazz Lounge Evening",
        interest: "nightlife",
        energy: "low",
        intensity: 1,
        ageSuitability: { min: 21, max: 95 },
        description: "Relaxed evening with live jazz and signature cocktails.",
        duration: "3 Hours",
        costLevel: 4,
        steps: ["Reserve a booth near stage", "Order a classic Old Fashioned", "Enjoy the late-night jam session"],
        alternatives: ["Nightlife & Pub Crawl", "Night Market"]
    }
]

export default function AIPlannerClient() {
    /* ---------------- STATE ---------------- */
    const [travelers, setTravelers] = useState<Traveler[]>([])
    const [selectedTripId, setSelectedTripId] = useState("")
    const [userTrips, setUserTrips] = useState<{ id: string; title: string }[]>([])
    const [loadingTrips, setLoadingTrips] = useState(true)
    const [importingMembers, setImportingMembers] = useState(false)

    const [plan, setPlan] = useState<{
        selected: { activity: ActivityItem; score: number }[]
        conflicts: string
        explanation: string
        suggestions: { name: string; items: string[] }[]
    } | null>(null)

    /* ---------------- FETCH TRIPS ---------------- */

    useEffect(() => {
        async function fetchTrips() {
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                // Fetch trips where user is a 'planner' member
                const { data, error } = await supabase
                    .from("trip_members")
                    .select("trip_id, trips(id, title)")
                    .eq("user_id", user.id)
                    .eq("role", "planner")

                if (error) throw error

                const formattedTrips = (data as any[]).map(item => ({
                    id: item.trips.id,
                    title: item.trips.title
                }))

                setUserTrips(formattedTrips)
            } catch (err) {
                console.error("Error fetching user trips:", err)
            } finally {
                setLoadingTrips(false)
            }
        }

        fetchTrips()
    }, [])

    /* ---------------- HANDLERS ---------------- */

    const removeTraveler = (id: string) => {
        setTravelers(travelers.filter(t => t.id !== id))
    }

    const handleImportTripMembers = async () => {
        if (!selectedTripId) return
        setImportingMembers(true)

        try {
            const { data, error } = await supabase
                .from("trip_members")
                .select(`
                    user_id,
                    profiles (
                        id,
                        full_name,
                        primary_interest,
                        energy_level,
                        dob
                    )
                `)
                .eq("trip_id", selectedTripId)

            if (error) throw error

            const members = data as any[]
            const importedTravelers: Traveler[] = members.map(m => {
                const p = m.profiles
                const energyMap: Record<string, Traveler["energy"]> = {
                    "low": "low",
                    "moderate": "medium",
                    "medium": "medium",
                    "high": "high",
                    "extreme": "extreme"
                }

                // Calculate age from dob
                let calculatedAge = 25
                if (p.dob) {
                    const birthDate = new Date(p.dob)
                    const today = new Date()
                    calculatedAge = today.getFullYear() - birthDate.getFullYear()
                    const m = today.getMonth() - birthDate.getMonth()
                    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                        calculatedAge--
                    }
                }

                return {
                    id: p.id || Math.random().toString(36).substr(2, 9),
                    name: p.full_name || "Unknown Member",
                    age: calculatedAge,
                    energy: energyMap[p.energy_level?.toLowerCase().trim() as string] || "medium",
                    interest: (p.primary_interest?.toLowerCase().trim() as Traveler["interest"]) || "culture"
                }
            })

            setTravelers(prev => {
                const existingIds = new Set(prev.map(t => t.id))
                const uniqueNew = importedTravelers.filter(t => !existingIds.has(t.id))
                return [...prev, ...uniqueNew]
            })

        } catch (err) {
            console.error("Error importing members:", err)
        } finally {
            setImportingMembers(false)
        }
    }

    /* ---------------- AI LOGIC ---------------- */

    const scoreActivity = (activity: ActivityItem, traveler: Traveler) => {
        let score = 0

        // Ensure consistent casing for comparison
        const tInterest = traveler.interest?.toLowerCase().trim()
        const aInterest = activity.interest?.toLowerCase().trim()
        const energyLevels = { low: 1, medium: 2, high: 3, extreme: 4 }
        const tEnergy = (traveler.energy?.toLowerCase().trim() || "medium") as keyof typeof energyLevels
        const aEnergy = (activity.energy?.toLowerCase().trim() || "medium") as keyof typeof energyLevels

        // 1. Interest Match (Weight: 6)
        if (aInterest === tInterest) score += 6

        // 2. Energy Alignment (Weight: 4)
        const diff = Math.abs((energyLevels[aEnergy] || 2) - (energyLevels[tEnergy] || 2))
        if (diff === 0) score += 4
        else if (diff === 1) score += 2

        // 3. Age Suitability (Weight: 5)
        const age = traveler.age || 25
        if (age >= activity.ageSuitability.min && age <= activity.ageSuitability.max) {
            score += 5
        } else {
            score -= 10 // Increased penalty for explicit suitability mismatch
        }

        // 4. STRICT Age-Intensity Safety Logic
        const isDeepSenior = age >= 65
        const isSenior = age > 50 // Threshold lowered to 50
        const isChild = age < 12  // Increased from 8 to 12 for higher safety margin

        const currentActivityEnergy = energyLevels[aEnergy] || 2

        // STRENGTHENED: If age > 50 or child, strictly block High/Extreme energy
        if ((isSenior || isChild) && currentActivityEnergy >= 3) {
            score -= 200 // Massive penalty to guarantee exclusion
        }

        // ABSOLUTE: If age >= 65, ONLY allow LOW energy activities
        if (isDeepSenior && currentActivityEnergy > 1) {
            score -= 500
        }

        // Boost for age-appropriate safe adventure like Safari for seniors/kids
        if ((isSenior || isChild) && aEnergy === "medium" && activity.intensity <= 6) {
            score += 15 // High incentive for safe matches like safaris
        }

        // Young adults ( < 30 ) get a boost for high intensity
        if (age >= 18 && age < 30 && currentActivityEnergy >= 3) score += 5

        return score
    }

    const detectConflicts = () => {
        const ages = travelers.map(t => t.age)
        const minAge = Math.min(...ages)
        const maxAge = Math.max(...ages)
        if (maxAge - minAge > 30) return "⚠ Multi-generational group: High diversity in physical capabilities."
        return "✅ Group dynamics appear balanced."
    }

    const generatePlan = () => {
        if (travelers.length === 0) {
            alert("Add travelers first!")
            return
        }

        let activityScores = ACTIVITIES.map(activity => {
            let totalScore = 0
            travelers.forEach(traveler => {
                totalScore += scoreActivity(activity, traveler)
            })
            return {
                activity: activity,
                score: totalScore
            }
        })

        activityScores.sort((a, b) => b.score - a.score)
        const selected = activityScores.slice(0, 3)

        const explanation = `RouteCraft AI has optimized this itinerary by cross-referencing ${travelers.length} traveler profiles against our safety and interest database. We've prioritized high-interest matches while strictly enforcing safety buffers for physical intensity levels.`

        const suggestions = travelers.map(traveler => {
            const tInterest = traveler.interest?.toLowerCase().trim()
            return {
                name: traveler.name,
                // FIXED: Now filters out any activity where the score for this specific traveler is negative/low
                items: ACTIVITIES.filter(a => {
                    const matchInterest = a.interest.toLowerCase().trim() === tInterest
                    const safetyCheck = scoreActivity(a, traveler) > 0 // Only suggest if the score is actually positive
                    return matchInterest && safetyCheck
                }).map(a => a.name)
            }
        })

        setPlan({
            selected,
            conflicts: detectConflicts(),
            explanation,
            suggestions
        })
    }

    /* ---------------- RENDER ---------------- */

    return (
        <div className="page-shell" style={{ paddingBottom: 80 }}>
            {/* Header */}
            <div className="mb-12">
                <div className="eyebrow">AI AGENT PROXY</div>
                <h1 className="section-title">
                    PERSONAL TRAVEL <em>PLANNER</em>
                </h1>
                <p className="text-steel-light max-w-2xl text-lg leading-relaxed">
                    Our AI Proxy coordinates preferences across your group to build the ultimate optimized itinerary.
                    Balancing budgets, energy levels, and interests in real-time.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column: Import Section */}
                <div className="lg:col-span-1">
                    <div className="bg-[#1a1a1a] border border-white/10 p-10 relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold to-racing-red" />

                        <div className="mb-10">
                            <h2 className="font-display text-2xl font-black flex items-center gap-3 text-white uppercase italic">
                                <Download className="text-gold" size={24} />
                                IMPORT <em>GROUP</em>
                            </h2>
                            <p className="text-xs text-zinc-500 font-bold tracking-widest mt-2 uppercase">Member Sync Module</p>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="block text-xs font-black tracking-[0.2em] text-zinc-400 uppercase">Target Trip Group</label>
                                <select
                                    value={selectedTripId}
                                    onChange={(e) => setSelectedTripId(e.target.value)}
                                    className="w-full bg-black border-2 border-zinc-800 p-4 text-white uppercase text-sm font-bold tracking-widest focus:border-racing-red outline-none disabled:opacity-50 transition-all custom-select"
                                    disabled={loadingTrips || userTrips.length === 0}
                                >
                                    <option value="">{loadingTrips ? "Loading..." : userTrips.length === 0 ? "No trips" : "-- Select a Trip --"}</option>
                                    {userTrips.map(trip => (
                                        <option key={trip.id} value={trip.id}>{trip.title}</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                onClick={handleImportTripMembers}
                                className="w-full bg-racing-red text-white py-5 font-display font-black uppercase text-sm tracking-[0.2em] transition-all hover:bg-racing-red/80 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                                disabled={!selectedTripId || importingMembers}
                            >
                                {importingMembers ? "SYNCING..." : "SYNC GROUP MEMBERS"}
                            </button>

                            <p className="text-xs text-zinc-600 uppercase font-medium leading-relaxed tracking-wider text-center">
                                Fetching profiles, interests, and medical safety data from secure member database.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Group Roster */}
                <div className="lg:col-span-2 space-y-12">
                    <div className="flex items-center justify-between border-b-2 border-zinc-800 pb-6 mb-8">
                        <h2 className="font-display text-3xl font-black italic text-white uppercase">
                            GROUP <em>ROSTER</em>
                        </h2>
                        <span className="text-zinc-500 font-mono text-sm tracking-tighter uppercase">{travelers.length} Travelers Active</span>
                    </div>

                    {travelers.length === 0 ? (
                        <div className="border-2 border-dashed border-zinc-800 p-24 text-center">
                            <Users size={64} className="mx-auto mb-6 text-zinc-800" />
                            <p className="uppercase tracking-[0.4em] text-xs font-black text-zinc-700">Awaiting data import</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {travelers.map(t => (
                                <div
                                    key={t.id}
                                    className="bg-zinc-900 border-2 border-zinc-800 p-8 flex justify-between items-start group hover:border-racing-red/50 transition-all shadow-xl"
                                >
                                    <div>
                                        <h3 className="font-display font-black text-2xl text-white mb-2 uppercase tracking-tight">{t.name}</h3>
                                        <div className="space-y-4 mt-6">
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm bg-zinc-800 text-gold px-4 py-1.5 font-black uppercase tracking-widest rounded-sm border border-gold/20">
                                                    AGE: {t.age}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-sm bg-zinc-800 text-zinc-400 px-4 py-1.5 font-black uppercase tracking-widest rounded-sm border border-white/5 flex items-center gap-2">
                                                    <Activity size={16} /> {t.energy}
                                                </span>
                                                <span className="text-sm bg-zinc-800 text-zinc-400 px-4 py-1.5 font-black uppercase tracking-widest rounded-sm border border-white/5 flex items-center gap-2">
                                                    <Heart size={16} /> {t.interest}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeTraveler(t.id)}
                                        className="text-zinc-700 hover:text-racing-red transition-colors"
                                    >
                                        <Trash2 size={28} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {travelers.length > 0 && (
                        <div className="flex justify-center pt-8">
                            <button
                                onClick={generatePlan}
                                className="w-full bg-racing-red text-white py-4 font-display font-black uppercase text-sm tracking-[0.2em] transition-all hover:bg-racing-red/90 shadow-lg flex items-center justify-center gap-3 italic"
                            >
                                <Brain size={18} className="animate-pulse" />
                                GENERATE OPTIMIZED SAFETY PLAN
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Results Section - Moved outside grid and centered */}
            {plan && (
                <div className="mt-20 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
                    {/* NEW: Detailed Optimized Itinerary */}
                    <div className="space-y-8">
                        <div className="flex flex-col items-center text-center gap-4 border-b-2 border-zinc-800 pb-8">
                            <Compass className="text-racing-red" size={36} />
                            <h2 className="font-display text-4xl font-black italic text-white uppercase">
                                OPTIMIZED <em>ITINERARY</em>
                            </h2>
                            <p className="text-zinc-500 text-xs font-black tracking-[0.4em] uppercase">RouteCraft Intelligence Report</p>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            {plan.selected.map((item, idx) => (
                                <div key={idx} className="bg-[#161616] border border-white/5 p-8 relative group hover:border-racing-red/30 transition-all overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-racing-red opacity-50 group-hover:opacity-100 transition-opacity" />

                                    <div className="flex flex-col md:flex-row justify-between gap-6 mb-8">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] font-black tracking-[0.3em] uppercase text-racing-red bg-racing-red/10 px-3 py-1">Priority {idx + 1}</span>
                                                <span className="text-[10px] font-black tracking-[0.3em] uppercase text-gold bg-gold/10 px-3 py-1">Score: {item.score}</span>
                                            </div>
                                            <h3 className="font-display text-4xl font-black text-white uppercase tracking-tighter">{item.activity.name}</h3>
                                            <p className="text-zinc-400 max-w-2xl leading-relaxed italic">{item.activity.description}</p>
                                        </div>

                                        <div className="flex flex-row md:flex-col gap-4 justify-end">
                                            <div className="bg-zinc-900 p-4 border border-white/5 flex items-center gap-3">
                                                <Clock size={16} className="text-racing-red" />
                                                <div>
                                                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Duration</p>
                                                    <p className="text-xs font-bold text-white uppercase">{item.activity.duration}</p>
                                                </div>
                                            </div>
                                            <div className="bg-zinc-900 p-4 border border-white/5 flex items-center gap-3">
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <DollarSign key={i} size={12} className={i < item.activity.costLevel ? "text-gold" : "text-zinc-800"} />
                                                    ))}
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Cost Level</p>
                                                    <p className="text-xs font-bold text-white uppercase">{item.activity.costLevel}/5</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-white/5">
                                        {/* Plan of Action */}
                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 text-[11px] font-black text-zinc-300 uppercase tracking-[0.2em]">
                                                <ListChecks size={14} className="text-racing-red" />
                                                Plan of Action
                                            </h4>
                                            <ul className="space-y-3">
                                                {item.activity.steps.map((step, sIdx) => (
                                                    <li key={sIdx} className="flex items-start gap-3 group/step">
                                                        <span className="text-[10px] font-black text-racing-red mt-1">0{sIdx + 1}</span>
                                                        <p className="text-sm text-zinc-400 group-hover/step:text-zinc-200 transition-colors">{step}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Alternatives */}
                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 text-[11px] font-black text-zinc-300 uppercase tracking-[0.2em]">
                                                <Repeat size={14} className="text-gold" />
                                                Route Alternatives
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {item.activity.alternatives.map((alt, aIdx) => (
                                                    <div key={aIdx} className="bg-zinc-900 border border-white/5 px-4 py-2 flex items-center gap-2 hover:border-gold/50 transition-all cursor-pointer group/alt">
                                                        <span className="text-[10px] font-bold text-zinc-500 group-hover/alt:text-gold">{alt}</span>
                                                        <ChevronRight size={12} className="text-zinc-700 group-hover/alt:text-gold" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Conflict Analysis */}
                    <div style={{ background: "#1a1a1a", border: "1px solid rgba(212,175,55,0.3)", padding: 40, position: "relative" }}>
                        <div style={{ height: "3px", width: "100%", background: "#d4af37", position: "absolute", top: 0, left: 0 }} />

                        <div className="flex items-center gap-4 mb-6">
                            <div className="bg-[#d4af3715] p-3 text-[#d4af37]">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 className="font-display text-2xl font-black italic uppercase">AI GROUP <em>CONFLICT ANALYSIS</em></h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 bg-zinc-900/30 border border-zinc-800">
                                <div className="flex items-center gap-2 text-[#d4af37] mb-3 text-gold">
                                    <Zap size={16} className="text-gold" />
                                    <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-gold">Safety & Dynamic Status</span>
                                </div>
                                <p className="text-sm text-zinc-400 leading-relaxed font-body italic border-l-2 border-gold/30 pl-4">
                                    {plan.conflicts}
                                </p>
                            </div>

                            <div className="p-6 bg-zinc-900/30 border border-zinc-800">
                                <div className="flex items-center gap-2 text-racing-red mb-3">
                                    <Brain size={16} />
                                    <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-racing-red">AI Optimization Rationale</span>
                                </div>
                                <p className="text-sm text-zinc-400 leading-relaxed font-body italic border-l-2 border-racing-red/30 pl-4">
                                    {plan.explanation}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Personalized Suggestions remain since they are specialized */}
                    <div>
                        <h3 className="font-display text-xl font-black mb-6 flex items-center gap-3">
                            <Target size={20} className="text-racing-red" />
                            PERSONALIZED <em>SUGGESTIONS</em>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {plan.suggestions.map((s, i) => (
                                <div key={i} className="p-6 border border-zinc-800 bg-[#161616]">
                                    <h4 className="font-display font-black text-racing-red mb-3 tracking-widest uppercase">{s.name}</h4>
                                    <ul className="space-y-2">
                                        {s.items.map((item, idx) => (
                                            <li key={idx} className="text-[10px] text-zinc-500 flex items-center gap-2 uppercase tracking-tight">
                                                <div className="w-1 h-1 bg-racing-red rounded-full" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
