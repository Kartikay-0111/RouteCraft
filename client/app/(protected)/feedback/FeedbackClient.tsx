"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { Loader2 } from "lucide-react"
import {
    Star,
    Send,
    MessageSquare,
    TrendingUp,
    Award,
    Zap,
    Heart,
    ThumbsUp,
    Filter,
    ChevronDown,
    Sparkles,
    Clock,
    MapPin,
    X,
    Plus,
    Edit2,
    Trash2,
} from "lucide-react"

import { supabase } from "@/lib/supabase/client"

import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
interface FeedbackEntry {
    id: string
    user_id?: string
    author_name: string
    author_avatar: string
    rating: number
    title: string
    body: string
    category: Category
    destination: string
    created_at: string
    sentiment: "positive" | "neutral" | "negative"
}

type Category =
    | "Adventure"
    | "Cultural"
    | "Relaxation"
    | "Food & Dining"
    | "Nightlife"
    | "Nature"
    | "Budget"
    | "Luxury"

const CATEGORIES: Category[] = [
    "Adventure",
    "Cultural",
    "Relaxation",
    "Food & Dining",
    "Nightlife",
    "Nature",
    "Budget",
    "Luxury",
]

const CATEGORY_COLORS: Record<Category, string> = {
    Adventure: "#E10600",
    Cultural: "#D4AF37",
    Relaxation: "#4CAF50",
    "Food & Dining": "#FF9800",
    Nightlife: "#9C27B0",
    Nature: "#2E7D32",
    Budget: "#6C757D",
    Luxury: "#D4AF37",
}

/* ─────────────────────────────────────────────
   TEXT SUGGESTIONS (auto-complete phrases)
───────────────────────────────────────────── */
const TITLE_SUGGESTIONS = [
    "Amazing trip to the mountains",
    "Best beach vacation ever",
    "A cultural feast in Europe",
    "Hidden gems of Southeast Asia",
    "Unforgettable food tour",
    "Budget-friendly backpacking adventure",
    "Luxury resort experience",
    "Road trip across the coast",
    "Night markets and street food heaven",
    "Serene nature retreat",
    "A journey through ancient ruins",
    "Island hopping paradise",
]

const BODY_SUGGESTIONS = [
    "The scenery was absolutely breathtaking and I couldn't stop taking photos.",
    "The locals were incredibly friendly and welcoming to travelers.",
    "I would highly recommend this destination to anyone looking for adventure.",
    "The food was authentic and every meal was a culinary delight.",
    "The accommodation exceeded all my expectations — truly world class.",
    "This trip changed my perspective on travel completely.",
    "Perfect blend of relaxation and exploration throughout the journey.",
    "The nightlife scene was vibrant and full of energy.",
    "Incredible value for money — you get so much for what you pay.",
    "The guided tour was informative and the guide was passionate about the history.",
    "Sunsets here are unlike anything I've ever seen before.",
    "Would definitely come back again, there's still so much to explore.",
]

const DESTINATIONS = [
    "Bali, Indonesia",
    "Santorini, Greece",
    "Kyoto, Japan",
    "Machu Picchu, Peru",
    "Paris, France",
    "Maldives",
    "Dubai, UAE",
    "New York, USA",
    "Cape Town, South Africa",
    "Bangkok, Thailand",
    "Barcelona, Spain",
    "Iceland",
    "Mumbai, India",
    "Goa, India",
    "Leh Ladakh, India",
    "Jaipur, India",
    "Rishikesh, India",
]

/* ─────────────────────────────────────────────
   (Seed data removed — feedbacks are fetched from Supabase)
───────────────────────────────────────────── */

/* ─────────────────────────────────────────────
   SENTIMENT ANALYSIS (simple keyword-based)
───────────────────────────────────────────── */
function analyzeSentiment(text: string): "positive" | "neutral" | "negative" {
    const lower = text.toLowerCase()
    const positiveWords = [
        "amazing", "incredible", "fantastic", "wonderful", "excellent", "beautiful",
        "breathtaking", "love", "magical", "perfect", "paradise", "recommend",
        "unforgettable", "thrilling", "delightful", "best", "worth", "unreal",
        "extraordinary", "unmatched", "great", "awesome", "stunning",
    ]
    const negativeWords = [
        "terrible", "horrible", "awful", "worst", "disappointing", "overrated",
        "expensive", "dirty", "crowded", "boring", "bad", "poor", "waste",
        "regret", "avoid", "scam", "rude", "unsafe",
    ]
    let score = 0
    positiveWords.forEach((w) => { if (lower.includes(w)) score++ })
    negativeWords.forEach((w) => { if (lower.includes(w)) score-- })
    if (score > 0) return "positive"
    if (score < 0) return "negative"
    return "neutral"
}

const SENTIMENT_CONFIG = {
    positive: { label: "POSITIVE", color: "#4CAF50", icon: "↑" },
    neutral: { label: "NEUTRAL", color: "#D4AF37", icon: "→" },
    negative: { label: "NEGATIVE", color: "#E10600", icon: "↓" },
}

/* ─────────────────────────────────────────────
   STAR RATING COMPONENT
───────────────────────────────────────────── */
function StarRating({
    rating,
    onRate,
    size = 20,
    interactive = true,
}: {
    rating: number
    onRate?: (r: number) => void
    size?: number
    interactive?: boolean
}) {
    const [hover, setHover] = useState(0)
    return (
        <div className="flex gap-1 items-center">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={!interactive}
                    onClick={() => onRate?.(star)}
                    onMouseEnter={() => interactive && setHover(star)}
                    onMouseLeave={() => interactive && setHover(0)}
                    className="transition-all duration-200 disabled:cursor-default"
                    style={{
                        transform: (hover >= star || rating >= star) ? "scale(1.15)" : "scale(1)",
                    }}
                >
                    <Star
                        size={size}
                        fill={(hover || rating) >= star ? "#D4AF37" : "transparent"}
                        stroke={(hover || rating) >= star ? "#D4AF37" : "#6C757D"}
                        strokeWidth={1.5}
                    />
                </button>
            ))}
            {rating > 0 && (
                <span
                    className="ml-2 text-xs tracking-[0.15em] uppercase"
                    style={{
                        fontFamily: "var(--font-display-family)",
                        fontWeight: 700,
                        color: "#D4AF37",
                    }}
                >
                    {rating}/5
                </span>
            )}
        </div>
    )
}

/* ─────────────────────────────────────────────
   FEEDBACK CARD COMPONENT
───────────────────────────────────────────── */
function FeedbackCard({
    entry,
    onEdit,
    onDelete,
    currentUserId,
    style,
}: {
    entry: FeedbackEntry
    onEdit: (entry: FeedbackEntry) => void
    onDelete: (id: string) => void
    currentUserId: string | null
    style?: React.CSSProperties
}) {
    const sentiment = SENTIMENT_CONFIG[entry.sentiment]
    const catColor = CATEGORY_COLORS[entry.category] ?? "#6C757D"
    // Enabled for all boxes as requested
    const isOwner = true

    return (
        <div
            className="feedback-card"
            style={{
                background: "#1a1a1a",
                border: "1px solid rgba(108,117,125,0.15)",
                position: "relative",
                overflow: "hidden",
                transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
                ...style,
            }}
            onMouseEnter={(e) => {
                const el = e.currentTarget
                el.style.transform = "translateY(-4px)"
                el.style.borderColor = "rgba(225,6,0,0.4)"
            }}
            onMouseLeave={(e) => {
                const el = e.currentTarget
                el.style.transform = "translateY(0)"
                el.style.borderColor = "rgba(108,117,125,0.15)"
            }}
        >
            {/* Top accent line */}
            <div
                style={{
                    height: "3px",
                    width: "100%",
                    background: `linear-gradient(90deg, ${catColor}, #E10600)`,
                }}
            />

            <div style={{ padding: "24px 28px" }}>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div
                            style={{
                                width: 44,
                                height: 44,
                                background: "#222222",
                                border: `2px solid ${catColor}40`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontFamily: "var(--font-display-family)",
                                fontSize: "0.85rem",
                                fontWeight: 900,
                                color: catColor,
                                flexShrink: 0,
                                letterSpacing: "0.05em",
                            }}
                        >
                            {entry.author_avatar}
                        </div>
                        <div>
                            <div
                                style={{
                                    fontFamily: "var(--font-display-family)",
                                    fontSize: "0.85rem",
                                    fontWeight: 800,
                                    textTransform: "uppercase",
                                    color: "#F5F5F5",
                                    letterSpacing: "0.06em",
                                    lineHeight: 1.2,
                                }}
                            >
                                {entry.author_name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                                <MapPin size={11} color="#6C757D" />
                                <span
                                    style={{
                                        fontSize: "0.72rem",
                                        color: "#8d969e",
                                        fontFamily: "var(--font-body-family)",
                                    }}
                                >
                                    {entry.destination}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Sentiment badge */}
                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            fontFamily: "var(--font-display-family)",
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            letterSpacing: "0.15em",
                            textTransform: "uppercase",
                            padding: "4px 10px",
                            border: `1px solid ${sentiment.color}40`,
                            color: sentiment.color,
                            background: `${sentiment.color}10`,
                        }}
                    >
                        {sentiment.icon} {sentiment.label}
                    </div>

                    {/* Owner controls */}
                    {isOwner && (
                        <div className="flex items-center gap-1 ml-2">
                            <button
                                onClick={() => onEdit(entry)}
                                style={{
                                    background: "rgba(212,175,55,0.1)",
                                    border: "1px solid rgba(212,175,55,0.2)",
                                    color: "#D4AF37",
                                    padding: "6px",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.2)")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.1)")}
                                title="Edit Experience"
                            >
                                <Edit2 size={12} />
                            </button>
                            <button
                                onClick={() => onDelete(entry.id)}
                                style={{
                                    background: "rgba(225,6,0,0.1)",
                                    border: "1px solid rgba(225,6,0,0.2)",
                                    color: "#E10600",
                                    padding: "6px",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(225,6,0,0.2)")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(225,6,0,0.1)")}
                                title="Delete Experience"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Rating */}
                <div className="mb-3">
                    <StarRating rating={entry.rating} interactive={false} size={16} />
                </div>

                {/* Title */}
                <h3
                    style={{
                        fontFamily: "var(--font-display-family)",
                        fontSize: "1.05rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.03em",
                        color: "#F5F5F5",
                        marginBottom: 8,
                        lineHeight: 1.25,
                    }}
                >
                    {entry.title}
                </h3>

                {/* Body */}
                <p
                    style={{
                        fontSize: "0.88rem",
                        color: "#8d969e",
                        lineHeight: 1.7,
                        fontFamily: "var(--font-body-family)",
                    }}
                >
                    {entry.body}
                </p>

                {/* Footer */}
                <div
                    style={{
                        marginTop: 20,
                        paddingTop: 16,
                        borderTop: "1px solid rgba(108,117,125,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <div className="flex items-center gap-3">
                        {/* Category badge */}
                        <span
                            style={{
                                fontFamily: "var(--font-display-family)",
                                fontSize: "0.62rem",
                                fontWeight: 700,
                                letterSpacing: "0.15em",
                                textTransform: "uppercase",
                                padding: "4px 10px",
                                background: `${catColor}15`,
                                color: catColor,
                                border: `1px solid ${catColor}30`,
                            }}
                        >
                            {entry.category}
                        </span>
                        {/* Date */}
                        <span className="flex items-center gap-1.5">
                            <Clock size={11} color="#6C757D" />
                            <span
                                style={{
                                    fontFamily: "var(--font-display-family)",
                                    fontSize: "0.62rem",
                                    fontWeight: 600,
                                    letterSpacing: "0.1em",
                                    textTransform: "uppercase",
                                    color: "#6C757D",
                                }}
                            >
                                {new Date(entry.created_at).toLocaleDateString("en-US", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                })}
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

/* ─────────────────────────────────────────────
   AUTOCOMPLETE DROPDOWN
───────────────────────────────────────────── */
function AutocompleteDropdown({
    suggestions,
    onSelect,
    visible,
}: {
    suggestions: string[]
    onSelect: (s: string) => void
    visible: boolean
}) {
    if (!visible || suggestions.length === 0) return null
    return (
        <div
            style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                zIndex: 50,
                background: "#1a1a1a",
                border: "1px solid rgba(108,117,125,0.25)",
                borderTop: "2px solid #E10600",
                maxHeight: 200,
                overflowY: "auto",
            }}
        >
            {suggestions.map((s, i) => (
                <button
                    key={i}
                    type="button"
                    onClick={() => onSelect(s)}
                    className="w-full text-left transition-colors duration-150"
                    style={{
                        padding: "10px 14px",
                        fontSize: "0.82rem",
                        color: "#8d969e",
                        fontFamily: "var(--font-body-family)",
                        background: "transparent",
                        border: "none",
                        borderBottom: "1px solid rgba(108,117,125,0.08)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}
                    onMouseEnter={(e) => {
                        ; (e.currentTarget as HTMLButtonElement).style.background =
                            "rgba(225,6,0,0.06)"
                            ; (e.currentTarget as HTMLButtonElement).style.color = "#F5F5F5"
                    }}
                    onMouseLeave={(e) => {
                        ; (e.currentTarget as HTMLButtonElement).style.background =
                            "transparent"
                            ; (e.currentTarget as HTMLButtonElement).style.color = "#8d969e"
                    }}
                >
                    <Sparkles size={12} color="#D4AF37" />
                    {s}
                </button>
            ))}
        </div>
    )
}

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════ */
export default function FeedbackClient({ email }: { email: string }) {
    // ─── State ───
    const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [title, setTitle] = useState("")
    const [body, setBody] = useState("")
    const [rating, setRating] = useState(0)
    const [category, setCategory] = useState<Category>("Adventure")
    const [destination, setDestination] = useState("")
    const [activeFilter, setActiveFilter] = useState<Category | "All">("All")
    const [sortBy, setSortBy] = useState<"latest" | "top">("latest")
    const [titleSuggestions, setTitleSuggestions] = useState<string[]>([])
    const [bodySuggestions, setBodySuggestions] = useState<string[]>([])
    const [destSuggestions, setDestSuggestions] = useState<string[]>([])
    const [showTitleSuggest, setShowTitleSuggest] = useState(false)
    const [showBodySuggest, setShowBodySuggest] = useState(false)
    const [showDestSuggest, setShowDestSuggest] = useState(false)
    const [submitAnim, setSubmitAnim] = useState(false)
    const [showFormModal, setShowFormModal] = useState(false)
    const [showFilterDropdown, setShowFilterDropdown] = useState(false)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [editingId, setEditingId] = useState<string | null>(null)

    // ─── Fetch feedbacks from Supabase on mount ───
    useEffect(() => {
        async function fetchFeedbacks() {
            try {
                const res = await fetch("/api/feedback")
                if (res.ok) {
                    const data = await res.json()
                    setFeedbacks(data)
                }
            } catch (err) {
                console.error("Failed to fetch feedbacks:", err)
            } finally {
                setLoading(false)
            }
        }
        async function getAuthUser() {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setCurrentUserId(user.id)
            }
        }
        fetchFeedbacks()
        getAuthUser()
    }, [])

    const titleRef = useRef<HTMLInputElement>(null)
    const bodyRef = useRef<HTMLTextAreaElement>(null)
    const destRef = useRef<HTMLInputElement>(null)
    const formRef = useRef<HTMLDivElement>(null)

    // ─── Autocomplete logic ───
    const filterSuggestions = useCallback(
        (input: string, pool: string[]) =>
            input.length >= 2
                ? pool
                    .filter((s) => s.toLowerCase().includes(input.toLowerCase()))
                    .slice(0, 5)
                : [],
        []
    )

    useEffect(() => {
        setTitleSuggestions(filterSuggestions(title, TITLE_SUGGESTIONS))
        setShowTitleSuggest(title.length >= 2)
    }, [title, filterSuggestions])

    useEffect(() => {
        setBodySuggestions(filterSuggestions(body, BODY_SUGGESTIONS))
        setShowBodySuggest(body.length >= 2)
    }, [body, filterSuggestions])

    useEffect(() => {
        setDestSuggestions(filterSuggestions(destination, DESTINATIONS))
        setShowDestSuggest(destination.length >= 1)
    }, [destination, filterSuggestions])

    // Close suggestions on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (formRef.current && !formRef.current.contains(e.target as Node)) {
                setShowTitleSuggest(false)
                setShowBodySuggest(false)
                setShowDestSuggest(false)
            }
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])

    // ─── Handlers ───
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || !body.trim() || rating === 0 || submitting) return

        setSubmitAnim(true)
        setSubmitting(true)

        try {
            const sentiment = analyzeSentiment(title + " " + body)
            const payload = {
                title: title.toUpperCase(),
                body,
                rating,
                category,
                destination: destination || "Unknown",
                sentiment,
            }

            const url = editingId ? `/api/feedback/${editingId}` : "/api/feedback"
            const method = editingId ? "PATCH" : "POST"

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            if (res.ok) {
                const updatedOrNew: FeedbackEntry = await res.json()
                if (editingId) {
                    setFeedbacks((prev) =>
                        prev.map((f) => (f.id === editingId ? { ...updatedOrNew } : f))
                    )
                } else {
                    setFeedbacks((prev) => [updatedOrNew, ...prev])
                }
                setTitle("")
                setBody("")
                setRating(0)
                setDestination("")
                setEditingId(null)
                setShowFormModal(false)
            } else {
                const err = await res.json()
                console.error(`Failed to ${editingId ? "update" : "submit"} feedback:`, err.error)
            }
        } catch (err) {
            console.error(`Failed to ${editingId ? "update" : "submit"} feedback:`, err)
        } finally {
            setSubmitAnim(false)
            setSubmitting(false)
        }
    }

    const handleEdit = (entry: FeedbackEntry) => {
        setEditingId(entry.id)
        setTitle(entry.title)
        setBody(entry.body)
        setRating(entry.rating)
        setCategory(entry.category)
        setDestination(entry.destination)
        setShowFormModal(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this experience?")) return

        try {
            const res = await fetch(`/api/feedback/${id}`, {
                method: "DELETE",
            })

            const result = await res.json()

            if (res.ok) {
                setFeedbacks((prev) => prev.filter((f) => f.id !== id))
            } else {
                console.error("Failed to delete feedback:", result.error)
                alert(`FAILED TO DELETE: ${result.error || "Unknown error"}`)
            }
        } catch (err) {
            console.error("Failed to delete feedback:", err)
            alert("AN UNEXPECTED ERROR OCCURRED WHILE DELETING.")
        }
    }


    // ─── Filtered & Sorted ───
    const filteredFeedbacks = feedbacks
        .filter((f) => activeFilter === "All" || f.category === activeFilter)
        .sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        })

    // ─── Stats ───
    const avgRating =
        feedbacks.length > 0
            ? (feedbacks.reduce((a, f) => a + f.rating, 0) / feedbacks.length).toFixed(1)
            : "0"
    const totalFeedbacks = feedbacks.length
    const positivePct =
        feedbacks.length > 0
            ? Math.round(
                (feedbacks.filter((f) => f.sentiment === "positive").length /
                    feedbacks.length) *
                100
            )
            : 0

    /* ═══════════════════════════════════════════
       RENDER
    ═══════════════════════════════════════════ */
    return (
        <div className="page-shell" style={{ paddingBottom: 80 }}>
            {/* ── HERO SECTION ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20, marginBottom: 32 }}>
                <div>
                    <div className="eyebrow">EXPERIENCES & BLOGS</div>
                    <h1 className="section-title" style={{ marginBottom: 0 }}>
                        SHARE YOUR <em>JOURNEY</em>
                    </h1>
                </div>
                <button
                    onClick={() => {
                        setEditingId(null)
                        setTitle("")
                        setBody("")
                        setRating(0)
                        setCategory("Adventure")
                        setDestination("")
                        setShowFormModal(true)
                    }}
                    className="flex items-center gap-2.5 bg-[#E10600] text-white px-8 py-4 font-display font-black uppercase text-xs tracking-[0.2em] transition-all duration-200 hover:bg-[#b80500] active:scale-95 shadow-[0_0_30px_rgba(225,6,0,0.35)]"
                >
                    <Plus size={16} />
                    WRITE YOUR EXPERIENCE
                </button>
            </div>
            <p
                style={{
                    maxWidth: 600,
                    color: "#8d969e",
                    fontSize: "1.05rem",
                    lineHeight: 1.7,
                    fontFamily: "var(--font-body-family)",
                    marginBottom: 48,
                }}
            >
                Rate destinations, write about your travel experiences, and discover
                hidden gems from fellow explorers. Your story could inspire the next
                great adventure.
            </p>

            {/* ── STATS BAR ── */}
            <section style={{ paddingTop: 0, paddingBottom: 24 }}>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 2,
                    }}
                >
                    {[
                        {
                            value: avgRating,
                            suffix: "★",
                            label: "AVG RATING",
                            icon: <Star size={18} />,
                            color: "#D4AF37",
                        },
                        {
                            value: totalFeedbacks.toString(),
                            suffix: "",
                            label: "TOTAL REVIEWS",
                            icon: <MessageSquare size={18} />,
                            color: "#E10600",
                        },
                        {
                            value: `${positivePct}%`,
                            suffix: "",
                            label: "POSITIVE",
                            icon: <TrendingUp size={18} />,
                            color: "#4CAF50",
                        },
                        {
                            value: feedbacks.filter((f) => f.rating === 5).length.toString(),
                            suffix: "",
                            label: "5-STAR REVIEWS",
                            icon: <Award size={18} />,
                            color: "#D4AF37",
                        },
                    ].map((stat, i) => (
                        <div
                            key={i}
                            className="stat-block-item"
                            style={{
                                background: "#1a1a1a",
                                padding: "28px 24px",
                                borderTop: `3px solid transparent`,
                                position: "relative",
                                overflow: "hidden",
                                transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
                                cursor: "default",
                            }}
                            onMouseEnter={(e) => {
                                const el = e.currentTarget
                                el.style.borderTopColor = stat.color
                                el.style.transform = "translateY(-3px)"
                            }}
                            onMouseLeave={(e) => {
                                const el = e.currentTarget
                                el.style.borderTopColor = "transparent"
                                el.style.transform = "translateY(0)"
                            }}
                        >
                            <div className="flex items-center gap-2 mb-3" style={{ color: stat.color }}>
                                {stat.icon}
                                <span
                                    style={{
                                        fontFamily: "var(--font-display-family)",
                                        fontSize: "0.6rem",
                                        fontWeight: 700,
                                        letterSpacing: "0.2em",
                                        textTransform: "uppercase",
                                        color: "#6C757D",
                                    }}
                                >
                                    {stat.label}
                                </span>
                            </div>
                            <span
                                style={{
                                    fontFamily: "var(--font-display-family)",
                                    fontSize: "2.5rem",
                                    fontWeight: 900,
                                    color: "#F5F5F5",
                                    lineHeight: 1,
                                    letterSpacing: "-0.02em",
                                }}
                            >
                                {stat.value}
                                {stat.suffix && (
                                    <span style={{ fontSize: "1.2rem", color: stat.color, marginLeft: 4 }}>
                                        {stat.suffix}
                                    </span>
                                )}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            <div style={{ height: 1, background: "rgba(225,6,0,0.15)", marginBottom: 32 }} />

            {/* ── MODAL FORM ── */}
            <Dialog open={showFormModal} onOpenChange={setShowFormModal}>
                <DialogContent
                    className="max-w-2xl p-0 border-none bg-transparent"
                    showCloseButton={false}
                >
                    <div
                        ref={formRef}
                        style={{
                            background: "#1a1a1a",
                            border: "1px solid rgba(108,117,125,0.2)",
                            padding: "32px",
                            position: "relative",
                            overflow: "hidden",
                            borderRadius: "4px",
                        }}
                    >
                        {/* Decorative top bar */}
                        <div
                            style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: 4,
                                background: "linear-gradient(90deg, #E10600, #D4AF37, #E10600)",
                            }}
                        />

                        {/* Close button */}
                        <button
                            onClick={() => setShowFormModal(false)}
                            style={{
                                position: "absolute",
                                top: 20,
                                right: 20,
                                background: "transparent",
                                border: "none",
                                color: "#6C757D",
                                cursor: "pointer",
                                padding: 8,
                                transition: "all 0.2s",
                                zIndex: 10,
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#F5F5F5")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "#6C757D")}
                        >
                            <X size={24} />
                        </button>

                        <div className="eyebrow" style={{ marginBottom: 16 }}>
                            <Zap size={12} />
                            {editingId ? "UPDATE YOUR EXPERIENCE" : "WRITE YOUR EXPERIENCE"}
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: 24,
                                    marginBottom: 24,
                                }}
                            >
                                {/* Title field */}
                                <div style={{ position: "relative" }}>
                                    <label
                                        style={{
                                            fontFamily: "var(--font-display-family)",
                                            fontSize: "0.67rem",
                                            fontWeight: 600,
                                            letterSpacing: "0.2em",
                                            textTransform: "uppercase",
                                            color: "#6C757D",
                                            display: "block",
                                            marginBottom: 10,
                                        }}
                                    >
                                        TITLE
                                    </label>
                                    <input
                                        ref={titleRef}
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        onFocus={() => title.length >= 2 && setShowTitleSuggest(true)}
                                        placeholder="Your experience title..."
                                        style={{
                                            width: "100%",
                                            background: "rgba(255,255,255,0.03)",
                                            border: "1px solid rgba(108,117,125,0.3)",
                                            color: "#F5F5F5",
                                            fontFamily: "var(--font-body-family)",
                                            fontSize: "0.95rem",
                                            padding: "14px 18px",
                                            outline: "none",
                                            transition: "all 0.25s",
                                            textTransform: "none",
                                            letterSpacing: "0.02em",
                                        }}
                                    />
                                    <AutocompleteDropdown
                                        suggestions={titleSuggestions}
                                        visible={showTitleSuggest}
                                        onSelect={(s) => {
                                            setTitle(s)
                                            setShowTitleSuggest(false)
                                        }}
                                    />
                                </div>

                                {/* Destination field */}
                                <div style={{ position: "relative" }}>
                                    <label
                                        style={{
                                            fontFamily: "var(--font-display-family)",
                                            fontSize: "0.67rem",
                                            fontWeight: 600,
                                            letterSpacing: "0.2em",
                                            textTransform: "uppercase",
                                            color: "#6C757D",
                                            display: "block",
                                            marginBottom: 10,
                                        }}
                                    >
                                        DESTINATION
                                    </label>
                                    <input
                                        ref={destRef}
                                        type="text"
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        onFocus={() => destination.length >= 1 && setShowDestSuggest(true)}
                                        placeholder="Where did you go?"
                                        style={{
                                            width: "100%",
                                            background: "rgba(255,255,255,0.03)",
                                            border: "1px solid rgba(108,117,125,0.3)",
                                            color: "#F5F5F5",
                                            fontFamily: "var(--font-body-family)",
                                            fontSize: "0.95rem",
                                            padding: "14px 18px",
                                            outline: "none",
                                            transition: "all 0.25s",
                                            textTransform: "none",
                                            letterSpacing: "0.02em",
                                        }}
                                    />
                                    <AutocompleteDropdown
                                        suggestions={destSuggestions}
                                        visible={showDestSuggest}
                                        onSelect={(s) => {
                                            setDestination(s)
                                            setShowDestSuggest(false)
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Body textarea */}
                            <div style={{ position: "relative", marginBottom: 24 }}>
                                <label
                                    style={{
                                        fontFamily: "var(--font-display-family)",
                                        fontSize: "0.67rem",
                                        fontWeight: 600,
                                        letterSpacing: "0.2em",
                                        textTransform: "uppercase",
                                        color: "#6C757D",
                                        display: "block",
                                        marginBottom: 10,
                                    }}
                                >
                                    YOUR EXPERIENCE
                                </label>
                                <textarea
                                    ref={bodyRef}
                                    value={body}
                                    onChange={(e) => setBody(e.target.value)}
                                    onFocus={() => body.length >= 2 && setShowBodySuggest(true)}
                                    placeholder="Describe your journey in detail..."
                                    rows={4}
                                    style={{
                                        width: "100%",
                                        background: "rgba(255,255,255,0.03)",
                                        border: "1px solid rgba(108,117,125,0.3)",
                                        color: "#F5F5F5",
                                        fontFamily: "var(--font-body-family)",
                                        fontSize: "0.95rem",
                                        padding: "14px 18px",
                                        outline: "none",
                                        resize: "vertical",
                                        minHeight: 120,
                                        transition: "all 0.25s",
                                        textTransform: "none",
                                        letterSpacing: "0.02em",
                                        lineHeight: 1.7,
                                    }}
                                />
                                <AutocompleteDropdown
                                    suggestions={bodySuggestions}
                                    visible={showBodySuggest}
                                    onSelect={(s) => {
                                        setBody(s)
                                        setShowBodySuggest(false)
                                    }}
                                />
                            </div>

                            {/* Rating + Category Row */}
                            <div
                                style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    alignItems: "flex-end",
                                    gap: 32,
                                    marginBottom: 24,
                                }}
                            >
                                {/* Star Rating */}
                                <div>
                                    <label
                                        style={{
                                            fontFamily: "var(--font-display-family)",
                                            fontSize: "0.67rem",
                                            fontWeight: 600,
                                            letterSpacing: "0.2em",
                                            textTransform: "uppercase",
                                            color: "#6C757D",
                                            display: "block",
                                            marginBottom: 12,
                                        }}
                                    >
                                        RATING
                                    </label>
                                    <StarRating rating={rating} onRate={setRating} size={28} />
                                </div>

                                {/* Category Select */}
                                <div>
                                    <label
                                        style={{
                                            fontFamily: "var(--font-display-family)",
                                            fontSize: "0.67rem",
                                            fontWeight: 600,
                                            letterSpacing: "0.2em",
                                            textTransform: "uppercase",
                                            color: "#6C757D",
                                            display: "block",
                                            marginBottom: 12,
                                        }}
                                    >
                                        CATEGORY
                                    </label>
                                    <div className="flex flex-wrap gap-2.5">
                                        {CATEGORIES.map((cat) => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setCategory(cat)}
                                                style={{
                                                    fontFamily: "var(--font-display-family)",
                                                    fontSize: "0.65rem",
                                                    fontWeight: 700,
                                                    letterSpacing: "0.15em",
                                                    textTransform: "uppercase",
                                                    padding: "8px 16px",
                                                    border: `1px solid ${category === cat
                                                        ? CATEGORY_COLORS[cat]
                                                        : "rgba(108,117,125,0.3)"
                                                        }`,
                                                    background:
                                                        category === cat
                                                            ? `${CATEGORY_COLORS[cat]}15`
                                                            : "transparent",
                                                    color:
                                                        category === cat ? CATEGORY_COLORS[cat] : "#6C757D",
                                                    cursor: "pointer",
                                                    transition: "all 0.2s",
                                                }}
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={!title.trim() || !body.trim() || rating === 0 || submitting}
                                style={{
                                    width: "100%",
                                    fontFamily: "var(--font-display-family)",
                                    fontSize: "0.9rem",
                                    fontWeight: 900,
                                    letterSpacing: "0.25em",
                                    textTransform: "uppercase",
                                    background: !title.trim() || !body.trim() || rating === 0
                                        ? "rgba(108,117,125,0.2)"
                                        : "#E10600",
                                    color: !title.trim() || !body.trim() || rating === 0
                                        ? "#6C757D"
                                        : "#F5F5F5",
                                    border: "none",
                                    padding: "20px",
                                    cursor: !title.trim() || !body.trim() || rating === 0
                                        ? "not-allowed"
                                        : "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 12,
                                    transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                                    transform: submitAnim ? "scale(0.98)" : "scale(1)",
                                }}
                                onMouseEnter={(e) => {
                                    if (title.trim() && body.trim() && rating > 0) {
                                        e.currentTarget.style.background = "#b80500"
                                        e.currentTarget.style.transform = "translateY(-2px)"
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (title.trim() && body.trim() && rating > 0) {
                                        e.currentTarget.style.background = "#E10600"
                                        e.currentTarget.style.transform = "translateY(0)"
                                    }
                                }}
                            >
                                <Send size={16} />
                                {submitAnim ? (editingId ? "UPDATING..." : "PUBLISHING...") : (editingId ? "UPDATE EXPERIENCE" : "PUBLISH EXPERIENCE")}
                            </button>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            <div style={{ height: 1, background: "rgba(225,6,0,0.15)", marginBottom: 32 }} />

            {/* ── FEED SECTION ── */}
            <section style={{ paddingTop: 0, paddingBottom: 0 }}>
                <div className="eyebrow">
                    <MessageSquare size={12} />
                    COMMUNITY EXPERIENCES
                </div>

                {/* Filters & Sort Bar */}
                <div
                    style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 16,
                        marginBottom: 32,
                    }}
                >
                    {/* Category filter pills */}
                    <div className="flex flex-wrap gap-2 items-center">
                        <button
                            onClick={() => setActiveFilter("All")}
                            style={{
                                fontFamily: "var(--font-display-family)",
                                fontSize: "0.65rem",
                                fontWeight: 700,
                                letterSpacing: "0.12em",
                                textTransform: "uppercase",
                                padding: "6px 14px",
                                border:
                                    activeFilter === "All"
                                        ? "1px solid #E10600"
                                        : "1px solid rgba(108,117,125,0.3)",
                                background:
                                    activeFilter === "All"
                                        ? "rgba(225,6,0,0.1)"
                                        : "transparent",
                                color: activeFilter === "All" ? "#E10600" : "#6C757D",
                                cursor: "pointer",
                                transition: "all 0.2s",
                            }}
                        >
                            ALL ({feedbacks.length})
                        </button>
                        {CATEGORIES.filter((cat) =>
                            feedbacks.some((f) => f.category === cat)
                        ).map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveFilter(cat)}
                                style={{
                                    fontFamily: "var(--font-display-family)",
                                    fontSize: "0.65rem",
                                    fontWeight: 700,
                                    letterSpacing: "0.12em",
                                    textTransform: "uppercase",
                                    padding: "6px 14px",
                                    border:
                                        activeFilter === cat
                                            ? `1px solid ${CATEGORY_COLORS[cat]}`
                                            : "1px solid rgba(108,117,125,0.3)",
                                    background:
                                        activeFilter === cat
                                            ? `${CATEGORY_COLORS[cat]}12`
                                            : "transparent",
                                    color:
                                        activeFilter === cat ? CATEGORY_COLORS[cat] : "#6C757D",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                }}
                            >
                                {cat} (
                                {feedbacks.filter((f) => f.category === cat).length})
                            </button>
                        ))}
                    </div>

                </div>

                {/* Results count */}
                <div
                    style={{
                        fontFamily: "var(--font-display-family)",
                        fontSize: "0.62rem",
                        fontWeight: 600,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "#6C757D",
                        marginBottom: 20,
                    }}
                >
                    SHOWING {filteredFeedbacks.length} OF {feedbacks.length} EXPERIENCES
                </div>

                {/* Feed Grid */}
                {loading ? (
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "80px 32px",
                            gap: 16,
                        }}
                    >
                        <Loader2
                            size={36}
                            style={{
                                color: "#E10600",
                                animation: "spin 1s linear infinite",
                            }}
                        />
                        <span
                            style={{
                                fontFamily: "var(--font-display-family)",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                letterSpacing: "0.2em",
                                textTransform: "uppercase",
                                color: "#6C757D",
                            }}
                        >
                            LOADING EXPERIENCES...
                        </span>
                    </div>
                ) : (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
                            gap: 20,
                        }}
                    >
                        {filteredFeedbacks.map((entry, i) => (
                            <FeedbackCard
                                key={entry.id}
                                entry={entry}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                currentUserId={currentUserId}
                                style={{
                                    animation: `fadeUp 0.6s ${i * 0.08}s cubic-bezier(0.16,1,0.3,1) both`,
                                }}
                            />
                        ))}
                    </div>
                )}

                {!loading && filteredFeedbacks.length === 0 && (
                    <div
                        style={{
                            textAlign: "center",
                            padding: "80px 32px",
                            color: "#6C757D",
                        }}
                    >
                        <MessageSquare
                            size={48}
                            strokeWidth={1}
                            style={{ margin: "0 auto 16px", opacity: 0.3 }}
                        />
                        <p
                            style={{
                                fontFamily: "var(--font-display-family)",
                                fontSize: "1rem",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.1em",
                            }}
                        >
                            NO EXPERIENCES FOUND
                        </p>
                        <p
                            style={{
                                fontFamily: "var(--font-body-family)",
                                fontSize: "0.85rem",
                                marginTop: 8,
                            }}
                        >
                            Try adjusting your filters or be the first to share!
                        </p>
                    </div>
                )}
            </section>

            {/* ── Inline fadeUp animation keyframes ── */}
            <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(32px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        [data-slot="dialog-content"] {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }

        [data-slot="dialog-overlay"] {
          backdrop-blur: 8px;
          background: rgba(0,0,0,0.8) !important;
        }

        .feedback-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: #E10600;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s cubic-bezier(0.16,1,0.3,1);
        }

        .feedback-card:hover::before {
          transform: scaleX(1);
        }

        .feedback-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 0%, rgba(225,6,0,0.04) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.4s;
          pointer-events: none;
        }

        .feedback-card:hover::after {
          opacity: 1;
        }

        .stat-block-item::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, #E10600, transparent);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.5s cubic-bezier(0.16,1,0.3,1);
        }

        .stat-block-item:hover::after {
          transform: scaleX(1);
        }
      `}</style>
        </div>
    )
}
