"use client"

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { motion, AnimatePresence, useScroll, useTransform, useInView } from "framer-motion"
import {
    Upload, X, MapPin, Calendar, Camera, Loader2,
    Plus, ChevronLeft, ChevronRight, Flag, Clock, User,
    Pause, Play, Sparkles, Image as ImageIcon, Edit2, Trash2
} from "lucide-react"
import confetti from "canvas-confetti"
import { cn } from "@/lib/utils"

/* ═══════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════ */
interface GalleryPhoto {
    id: string
    user_id: string
    author_name: string
    image_url: string
    storage_path: string
    caption: string
    location: string
    created_at: string
}

/* ═══════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════ */
function fmtDate(s: string) {
    return new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
}
function fmtShort(s: string) {
    return new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" })
}

/* ═══════════════════════════════════════════════
   ENTRANCE ANIMATION WRAPPER
═══════════════════════════════════════════════ */
function FadeUp({ children, delay = 0, className = "" }: {
    children: React.ReactNode
    delay?: number
    className?: string
}) {
    const ref = useRef(null)
    const inView = useInView(ref, { once: true, margin: "-60px" })
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    )
}

/* ═══════════════════════════════════════════════
   HERO CINEMATIC CAROUSEL
═══════════════════════════════════════════════ */
function HeroCarousel({ photos, onOpen, onEdit, onDelete }: {
    photos: GalleryPhoto[]
    onOpen: (i: number) => void
    onEdit: (photo: GalleryPhoto) => void
    onDelete: (id: string) => void
}) {
    const [current, setCurrent] = useState(0)
    const [paused, setPaused] = useState(false)
    const [progress, setProgress] = useState(0)
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const nextRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const DURATION = 5500

    const goTo = useCallback((i: number) => {
        setCurrent((i + photos.length) % photos.length)
        setProgress(0)
    }, [photos.length])

    useEffect(() => {
        if (paused) { clearInterval(timerRef.current!); clearTimeout(nextRef.current!); return }
        const start = Date.now()
        timerRef.current = setInterval(() => setProgress(((Date.now() - start) % DURATION) / DURATION), 50)
        nextRef.current = setTimeout(() => goTo(current + 1), DURATION)
        return () => { clearInterval(timerRef.current!); clearTimeout(nextRef.current!) }
    }, [current, paused, goTo])

    const photo = photos[current]

    return (
        <div
            className="relative w-full overflow-hidden"
            style={{ height: "90vh", maxHeight: 820 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Background images — crossfade */}
            {photos.map((p, i) => (
                <motion.div key={p.id} className="absolute inset-0" animate={{ opacity: i === current ? 1 : 0 }} transition={{ duration: 1.4, ease: "easeInOut" }}>
                    <img src={p.image_url} alt={p.caption} className="w-full h-full object-cover" style={{ filter: "brightness(0.5) saturate(1.15)" }} draggable={false} />
                </motion.div>
            ))}

            {/* Cinematic overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-[#050505]/50 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/70 via-transparent to-transparent pointer-events-none" />
            {/* Noise */}
            <div className="absolute inset-0 opacity-[0.07] pointer-events-none mix-blend-overlay"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                    backgroundSize: "256px"
                }} />
            {/* CRT scanlines */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,1) 2px,rgba(0,0,0,1) 4px)" }} />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end px-10 md:px-20 pb-20 pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={current}
                        initial={{ opacity: 0, y: 36 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-3xl pointer-events-auto"
                    >
                        {/* Location badge */}
                        <div className="inline-flex items-center gap-2 border border-racing-red/40 bg-racing-red/10 backdrop-blur-sm px-3 py-1.5 mb-6">
                            <span className="w-1.5 h-1.5 rounded-full bg-racing-red animate-pulse" />
                            <span className="font-mono text-[9px] font-bold text-racing-red tracking-[0.45em] uppercase">
                                {photo.location || "Race Memory"}
                            </span>
                        </div>

                        {/* Main title */}
                        <h2 className="font-display font-black uppercase italic leading-[0.88] tracking-tighter text-white mb-5"
                            style={{ fontSize: "clamp(2.8rem,7vw,6.5rem)", textShadow: "0 4px 40px rgba(0,0,0,0.7)" }}>
                            {photo.caption || "Untitled Memory"}
                        </h2>

                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-6 mb-8">
                            {photo.author_name && (
                                <span className="flex items-center gap-2 font-mono text-[10px] font-bold text-white/45 uppercase tracking-widest">
                                    <User size={10} className="text-racing-red" />{photo.author_name}
                                </span>
                            )}
                            <span className="flex items-center gap-2 font-mono text-[10px] font-bold text-white/45 uppercase tracking-widest">
                                <Calendar size={10} className="text-racing-red" />{fmtDate(photo.created_at)}
                            </span>
                        </div>

                        {/* CTA buttons */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => onOpen(current)}
                                className="group flex items-center gap-2.5 bg-white text-black px-8 py-4 font-display font-black uppercase text-xs tracking-widest hover:bg-racing-red hover:text-white transition-all duration-200 active:scale-95"
                            >
                                <ImageIcon size={14} />
                                View Memory
                            </button>

                            <button
                                onClick={() => onEdit(photo)}
                                className="flex items-center gap-2 px-6 py-4 border border-white/20 text-white font-display font-black uppercase text-xs tracking-widest hover:border-racing-red hover:text-racing-red transition-all duration-200"
                                title="Edit Memory"
                            >
                                <Edit2 size={14} />
                            </button>

                            <button
                                onClick={() => onDelete(photo.id)}
                                className="flex items-center gap-2 px-6 py-4 border border-white/20 text-white font-display font-black uppercase text-xs tracking-widest hover:border-racing-red hover:text-racing-red transition-all duration-200"
                                title="Delete Memory"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Slide controls — right */}
            <div className="absolute bottom-10 right-10 md:right-20 flex flex-col items-end gap-5">
                {/* Slide counter */}
                <div className="font-mono text-[9px] font-bold text-white/30 tracking-widest flex items-center gap-1">
                    <AnimatePresence mode="wait">
                        <motion.span key={current} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="inline-block tabular-nums">
                            {String(current + 1).padStart(2, "0")}
                        </motion.span>
                    </AnimatePresence>
                    <span className="text-white/15"> / {String(photos.length).padStart(2, "0")}</span>
                </div>
                {/* Progress bars */}
                <div className="flex flex-col gap-2">
                    {photos.slice(0, 9).map((_, i) => (
                        <button key={i} onClick={() => goTo(i)} className="relative flex items-center justify-end">
                            <div className={cn("h-px transition-all duration-300", i === current ? "bg-white/40 w-10" : "bg-white/15 w-5 hover:w-7 hover:bg-white/25")} />
                            {i === current && (
                                <motion.div className="absolute right-0 h-px bg-racing-red origin-right" style={{ width: `${progress * 40}px` }} />
                            )}
                        </button>
                    ))}
                </div>
                {/* Pause */}
                <button onClick={() => setPaused(p => !p)} className="text-white/20 hover:text-white/60 transition-colors">
                    {paused ? <Play size={13} /> : <Pause size={13} />}
                </button>
            </div>

            {/* Prev / Next arrows */}
            <button onClick={() => goTo(current - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 border border-white/10 bg-black/40 backdrop-blur-sm flex items-center justify-center text-white/30 hover:text-white hover:border-white/30 hover:bg-black/60 transition-all">
                <ChevronLeft size={20} />
            </button>
            <button onClick={() => goTo(current + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 border border-white/10 bg-black/40 backdrop-blur-sm flex items-center justify-center text-white/30 hover:text-white hover:border-white/30 hover:bg-black/60 transition-all">
                <ChevronRight size={20} />
            </button>
        </div>
    )
}

/* ═══════════════════════════════════════════════
   HORIZONTAL FILMSTRIP CAROUSEL
═══════════════════════════════════════════════ */
function FilmstripCarousel({ photos, onOpen, onEdit, onDelete, title }: {
    photos: GalleryPhoto[]
    onOpen: (i: number, src: GalleryPhoto[]) => void
    onEdit: (photo: GalleryPhoto) => void
    onDelete: (id: string) => void
    title: string
}) {
    const trackRef = useRef<HTMLDivElement>(null)
    const [hovered, setHovered] = useState<string | null>(null)

    // Triple the photos to allow infinite scrolling
    const displayPhotos = useMemo(() => {
        if (photos.length === 0) return []
        return [...photos, ...photos, ...photos]
    }, [photos])

    const itemWidth = 320 // 300px width + 20px gap

    const scroll = (dir: "left" | "right") => {
        if (!trackRef.current) return
        trackRef.current.scrollBy({ left: dir === "right" ? itemWidth : -itemWidth, behavior: "smooth" })
    }

    const onScroll = () => {
        const el = trackRef.current
        if (!el || photos.length === 0) return

        const totalWidth = photos.length * itemWidth

        // Infinite loop logic: snap to middle set if we reach the ends
        if (el.scrollLeft < 20) {
            el.scrollLeft += totalWidth
        } else if (el.scrollLeft > el.scrollWidth - el.clientWidth - 20) {
            el.scrollLeft -= totalWidth
        }
    }

    // Initialize in the middle set
    useEffect(() => {
        if (trackRef.current && photos.length > 0) {
            trackRef.current.scrollLeft = photos.length * itemWidth
        }
    }, [photos])

    if (!photos.length) return null

    return (
        <FadeUp className="relative">
            {/* Section label */}
            <div className="flex items-center justify-between px-10 md:px-20 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-1 h-8 bg-racing-red" />
                    <h3 className="font-display text-3xl md:text-4xl font-black uppercase italic tracking-tighter text-white">{title}</h3>
                    <span className="font-mono text-[9px] font-bold text-white/20 tracking-widest border border-white/[0.08] px-2 py-1">{photos.length}</span>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => scroll("left")}
                        className="w-10 h-10 border flex items-center justify-center transition-all border-white/15 text-white hover:border-racing-red hover:text-racing-red">
                        <ChevronLeft size={16} />
                    </button>
                    <button onClick={() => scroll("right")}
                        className="w-10 h-10 border flex items-center justify-center transition-all border-white/15 text-white hover:border-racing-red hover:text-racing-red">
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            {/* Scroll track */}
            <div ref={trackRef} onScroll={onScroll}
                className="flex gap-5 overflow-x-auto px-10 md:px-20 pb-6 scrollbar-hide filmstrip-track"
                style={{ scrollSnapType: "x mandatory", scrollbarWidth: "none", msOverflowStyle: "none" }}>
                {displayPhotos.map((photo, i) => (
                    <motion.div key={`${photo.id}-${i}`}
                        className="relative flex-shrink-0 cursor-pointer group/card"
                        style={{ width: 300, scrollSnapAlign: "start" }}
                        whileHover={{ y: -8 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        onMouseEnter={() => setHovered(`${photo.id}-${i}`)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => onOpen(i % photos.length, photos)}
                    >
                        {/* Card image */}
                        <div className="relative overflow-hidden bg-neutral-900" style={{ aspectRatio: "3/4" }}>
                            <img
                                src={photo.image_url}
                                alt={photo.caption}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                                draggable={false}
                            />
                            {/* Scanlines */}
                            <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
                                style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,1) 2px,rgba(0,0,0,1) 4px)" }} />
                            {/* Base gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/5 to-transparent opacity-80" />

                            {/* Actions */}
                            <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                                <button onClick={e => { e.stopPropagation(); onEdit(photo) }}
                                    className="w-9 h-9 flex items-center justify-center backdrop-blur-md border bg-black/50 border-white/10 text-white/60 hover:text-white hover:border-racing-red transition-all">
                                    <Edit2 size={13} />
                                </button>

                                <button onClick={e => { e.stopPropagation(); onDelete(photo.id) }}
                                    className="w-9 h-9 flex items-center justify-center backdrop-blur-md border bg-black/50 border-white/10 text-white/60 hover:text-white hover:border-racing-red transition-all">
                                    <Trash2 size={13} />
                                </button>
                            </div>

                            {/* Hover overlay */}
                            <motion.div className="absolute inset-0 flex items-center justify-center bg-black/25"
                                animate={{ opacity: hovered === `${photo.id}-${i}` ? 1 : 0 }} transition={{ duration: 0.25 }}>
                                <div className="w-12 h-12 border-2 border-white flex items-center justify-center">
                                    <ImageIcon size={18} className="text-white" />
                                </div>
                            </motion.div>

                            {/* Bottom info */}
                            <div className="absolute bottom-0 left-0 right-0 p-5">
                                <p className="font-display text-xl font-black uppercase italic text-white tracking-tight leading-tight line-clamp-2">
                                    {photo.caption || "Untitled"}
                                </p>
                                {photo.location && (
                                    <p className="flex items-center gap-1.5 font-mono text-[8px] font-bold text-white/35 uppercase tracking-wider mt-2 truncate">
                                        <MapPin size={8} className="text-racing-red flex-shrink-0" />{photo.location}
                                    </p>
                                )}
                            </div>

                            {/* Red border on hover */}
                            <motion.div className="absolute inset-0 border-2 border-racing-red pointer-events-none"
                                animate={{ opacity: hovered === `${photo.id}-${i}` ? 1 : 0 }} transition={{ duration: 0.2 }} />
                        </div>

                        {/* Below-card meta */}
                        <div className="pt-3 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Clock size={9} className="text-white/20" />
                                <span className="font-mono text-[8px] font-bold text-white/20 uppercase tracking-widest">{fmtShort(photo.created_at)}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Fade edges */}
            <div className="absolute left-0 top-10 bottom-0 w-12 md:w-20 bg-gradient-to-r from-[#050505] to-transparent pointer-events-none" />
            <div className="absolute right-0 top-10 bottom-0 w-12 md:w-20 bg-gradient-to-l from-[#050505] to-transparent pointer-events-none" />
        </FadeUp>
    )
}

/* ═══════════════════════════════════════════════
   MASONRY GRID
═══════════════════════════════════════════════ */
function MasonryGrid({ photos, onOpen, onEdit, onDelete }: {
    photos: GalleryPhoto[]
    onOpen: (i: number, src: GalleryPhoto[]) => void
    onEdit: (photo: GalleryPhoto) => void
    onDelete: (id: string) => void
}) {
    const cols = [0, 1, 2].map(c => photos.map((p, i) => ({ ...p, gi: i })).filter((_, i) => i % 3 === c))

    return (
        <FadeUp className="px-10 md:px-20">
            {/* Header */}
            <div className="flex items-center gap-4 mb-10">
                <div className="w-1 h-8 bg-white/15" />
                <h3 className="font-display text-3xl md:text-4xl font-black uppercase italic tracking-tighter text-white">Complete Archive</h3>
                <span className="font-mono text-[9px] font-bold text-white/20 tracking-widest border border-white/[0.08] px-2 py-1">{photos.length}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {cols.map((col, ci) => (
                    <div key={ci} className="flex flex-col gap-4">
                        {col.map((photo, ri) => {
                            const tall = (ri + ci) % 3 === 0
                            return (
                                <motion.div key={photo.id}
                                    className="relative overflow-hidden group/m cursor-pointer"
                                    style={{ aspectRatio: tall ? "3/4" : "4/3" }}
                                    whileHover={{ scale: 1.015 }}
                                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                    onClick={() => onOpen(photo.gi, photos)}
                                >
                                    <img src={photo.image_url} alt={photo.caption}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover/m:scale-108"
                                        draggable={false} />

                                    {/* Hover overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-0 group-hover/m:opacity-100 transition-opacity duration-400" />

                                    {/* Info */}
                                    <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-3 opacity-0 group-hover/m:translate-y-0 group-hover/m:opacity-100 transition-all duration-400">
                                        <p className="font-display text-lg font-black uppercase italic text-white leading-tight line-clamp-2">{photo.caption || "Memory"}</p>
                                        {photo.location && (
                                            <p className="flex items-center gap-1.5 font-mono text-[8px] font-bold text-white/40 uppercase tracking-widest mt-1.5">
                                                <MapPin size={8} className="text-racing-red" />{photo.location}
                                            </p>
                                        )}
                                    </div>

                                    {/* Actions on hover */}
                                    <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover/m:opacity-100 transition-all z-10">
                                        <button onClick={e => { e.stopPropagation(); onEdit(photo) }}
                                            className="w-8 h-8 flex items-center justify-center backdrop-blur-md border bg-black/60 border-white/10 text-white hover:border-racing-red transition-all">
                                            <Edit2 size={12} />
                                        </button>

                                        <button onClick={e => { e.stopPropagation(); onDelete(photo.id) }}
                                            className="w-8 h-8 flex items-center justify-center backdrop-blur-md border bg-black/60 border-white/10 text-white hover:border-racing-red transition-all">
                                            <Trash2 size={12} />
                                        </button>
                                    </div>

                                    {/* Border flash */}
                                    <div className="absolute inset-0 border border-racing-red/0 group-hover/m:border-racing-red/30 transition-all duration-400 pointer-events-none" />
                                </motion.div>
                            )
                        })}
                    </div>
                ))}
            </div>
        </FadeUp>
    )
}

/* ═══════════════════════════════════════════════
   LIGHTBOX
═══════════════════════════════════════════════ */
function Lightbox({ photos, index, onClose, onNav, onEdit, onDelete }: {
    photos: GalleryPhoto[]
    index: number
    onClose: () => void
    onNav: (i: number) => void
    onEdit: (photo: GalleryPhoto) => void
    onDelete: (id: string) => void
}) {
    const photo = photos[index]
    const thumbRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
            if (e.key === "ArrowLeft") onNav((index - 1 + photos.length) % photos.length)
            if (e.key === "ArrowRight") onNav((index + 1) % photos.length)
        }
        window.addEventListener("keydown", handler)
        return () => window.removeEventListener("keydown", handler)
    }, [index, photos.length])

    // scroll active thumb into view
    useEffect(() => {
        const el = thumbRef.current?.children[index] as HTMLElement | undefined
        el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
    }, [index])

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/97 backdrop-blur-2xl"
        >
            {/* Blurred bg tint */}
            <div className="absolute inset-0 overflow-hidden">
                <img src={photo.image_url} className="w-full h-full object-cover opacity-[0.08] blur-3xl scale-110" alt="" aria-hidden />
            </div>
            {/* Red vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(225,6,0,0.04)_100%)] pointer-events-none" />

            {/* Close */}
            <button onClick={onClose} className="absolute top-7 right-7 z-20 w-11 h-11 border border-white/10 bg-black/50 backdrop-blur-sm flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all">
                <X size={18} />
            </button>

            {/* Counter */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 font-mono text-[8px] font-bold text-white/20 tracking-[0.5em] uppercase tabular-nums">
                {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
            </div>

            {/* Main content */}
            <div className="relative z-10 w-full h-full flex items-center justify-center px-20 py-16 gap-12">
                <AnimatePresence mode="wait">
                    <motion.div key={index}
                        initial={{ opacity: 0, scale: 0.95, x: 24 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95, x: -24 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col md:flex-row items-center justify-center gap-12 max-w-6xl w-full"
                    >
                        {/* Image with corner accents */}
                        <div className="relative flex-shrink-0">
                            <div className="absolute -top-5 -left-5 w-10 h-10 border-l-2 border-t-2 border-racing-red" />
                            <div className="absolute -bottom-5 -right-5 w-10 h-10 border-r-2 border-b-2 border-racing-red" />
                            <img src={photo.image_url} alt={photo.caption}
                                className="max-h-[62vh] max-w-[50vw] w-auto h-auto object-contain shadow-[0_40px_100px_rgba(0,0,0,0.8)]"
                                draggable={false} />
                        </div>

                        {/* Info panel */}
                        <div className="flex flex-col gap-5 min-w-[240px] max-w-xs w-full">
                            <div className="inline-flex items-center gap-2 border border-racing-red/30 bg-racing-red/10 px-3 py-1.5 self-start">
                                <Sparkles size={9} className="text-racing-red" />
                                <span className="font-mono text-[8px] font-bold text-racing-red tracking-[0.4em] uppercase">Race Memory</span>
                            </div>

                            <h2 className="font-display text-4xl md:text-5xl font-black uppercase italic text-white tracking-tighter leading-[0.88]">
                                {photo.caption || "Untitled Memory"}
                            </h2>

                            <div className="h-px bg-white/[0.06]" />

                            <div className="flex flex-col gap-4">
                                {photo.location && (
                                    <div className="flex items-start gap-3">
                                        <MapPin size={12} className="text-racing-red mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="font-mono text-[7px] font-bold text-white/20 uppercase tracking-widest mb-0.5">Location</p>
                                            <p className="font-display text-sm font-bold uppercase text-white/60">{photo.location}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-start gap-3">
                                    <Calendar size={12} className="text-racing-red mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-mono text-[7px] font-bold text-white/20 uppercase tracking-widest mb-0.5">Date</p>
                                        <p className="font-display text-sm font-bold uppercase text-white/60">{fmtDate(photo.created_at)}</p>
                                    </div>
                                </div>
                                {photo.author_name && (
                                    <div className="flex items-start gap-3">
                                        <User size={12} className="text-racing-red mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="font-mono text-[7px] font-bold text-white/20 uppercase tracking-widest mb-0.5">Captured by</p>
                                            <p className="font-display text-sm font-bold uppercase text-white/60">{photo.author_name}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="h-px bg-white/[0.06]" />

                            <div className="flex gap-2">
                                <button onClick={() => onEdit(photo)}
                                    className="px-4 py-3.5 border border-white/10 text-white/50 hover:border-racing-red hover:text-racing-red transition-all"
                                    title="Edit Memory">
                                    <Edit2 size={13} />
                                </button>

                                <button onClick={() => { onDelete(photo.id); if (photos.length <= 1) onClose() }}
                                    className="px-4 py-3.5 border border-white/10 text-white/50 hover:border-racing-red hover:text-racing-red transition-all"
                                    title="Delete Memory">
                                    <Trash2 size={13} />
                                </button>
                            </div>

                            {/* Thumbnail strip */}
                            <div ref={thumbRef} className="flex gap-2 overflow-x-auto pb-1"
                                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                                {photos.map((p, i) => (
                                    <button key={p.id} onClick={() => onNav(i)}
                                        className={cn("flex-shrink-0 w-14 h-10 overflow-hidden border-2 transition-all", i === index ? "border-racing-red opacity-100" : "border-transparent opacity-30 hover:opacity-60")}>
                                        <img src={p.image_url} className="w-full h-full object-cover" alt="" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Arrows */}
            <button onClick={() => onNav((index - 1 + photos.length) % photos.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 border border-white/10 bg-black/50 backdrop-blur-sm flex items-center justify-center text-white/25 hover:text-white hover:border-white/30 transition-all">
                <ChevronLeft size={22} />
            </button>
            <button onClick={() => onNav((index + 1) % photos.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 border border-white/10 bg-black/50 backdrop-blur-sm flex items-center justify-center text-white/25 hover:text-white hover:border-white/30 transition-all">
                <ChevronRight size={22} />
            </button>
        </motion.div>
    )
}

/* ═══════════════════════════════════════════════
   UPLOAD MODAL
═══════════════════════════════════════════════ */
function UploadModal({ onClose, onSuccess, initialData }: {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: GalleryPhoto | null
}) {
    const [uploading, setUploading] = useState(false)
    const [caption, setCaption] = useState(initialData?.caption ?? "")
    const [location, setLocation] = useState(initialData?.location ?? "")
    const [files, setFiles] = useState<File[]>([])
    const [previews, setPreviews] = useState<string[]>(initialData ? [initialData.image_url] : [])
    const fileRef = useRef<HTMLInputElement>(null)

    const addFiles = (incoming: File[]) => {
        setFiles(p => [...p, ...incoming])
        setPreviews(p => [...p, ...incoming.map(f => URL.createObjectURL(f))])
    }
    const removeFile = (i: number) => {
        URL.revokeObjectURL(previews[i])
        setFiles(p => p.filter((_, j) => j !== i))
        setPreviews(p => p.filter((_, j) => j !== i))
    }
    const handleUpload = async () => {
        if (initialData) {
            // Edit mode
            setUploading(true)
            try {
                const res = await fetch(`/api/gallery/${initialData.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ caption, location })
                })
                if (res.ok) {
                    onSuccess()
                }
            } finally { setUploading(false) }
            return
        }

        if (!files.length || uploading) return
        setUploading(true)
        try {
            for (const file of files) {
                const fd = new FormData()
                fd.append("file", file); fd.append("caption", caption); fd.append("location", location)
                await fetch("/api/gallery", { method: "POST", body: fd })
            }
            confetti({ particleCount: 180, spread: 90, colors: ["#E10600", "#FFFFFF", "#FF4D4D", "#FFD700"] })
            onSuccess()
        } finally { setUploading(false) }
    }

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/96 backdrop-blur-3xl" onClick={() => !uploading && onClose()} />

            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 30 }}
                transition={{ type: "spring", damping: 26, stiffness: 320 }}
                className="relative w-full max-w-4xl bg-[#090909] border border-white/[0.07] overflow-hidden"
            >
                <div className="h-[3px] bg-gradient-to-r from-transparent via-racing-red to-transparent" />

                <div className="flex flex-col md:flex-row min-h-[540px]">
                    {/* Dropzone */}
                    <div className="md:w-[55%] p-10 border-r border-white/[0.05] flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-display text-3xl font-black uppercase italic tracking-tighter">
                                    {initialData ? "Update" : "Add"} <span className="text-racing-red">Memory</span>
                                </h2>
                                <p className="font-mono text-[8px] text-white/20 tracking-widest uppercase mt-0.5">Upload photos to the archive</p>
                            </div>
                            <button onClick={onClose} className="text-white/20 hover:text-white transition-colors p-1"><X size={22} /></button>
                        </div>

                        <div onClick={() => !initialData && fileRef.current?.click()}
                            className={cn("flex-1 border-2 border-dashed flex flex-col items-center justify-center transition-all bg-black/20 min-h-[260px]",
                                files.length || initialData ? "border-racing-red/40" : "border-white/[0.07] hover:border-racing-red/25",
                                initialData && "cursor-default")}>
                            <input ref={fileRef} type="file" multiple className="hidden" accept="image/*"
                                onChange={e => addFiles(Array.from(e.target.files ?? []))} />

                            {previews.length ? (
                                <div className="grid grid-cols-3 gap-2.5 p-5 w-full overflow-y-auto max-h-72 content-start">
                                    {previews.map((url, i) => (
                                        <div key={i} className="relative aspect-square group/t">
                                            <img src={url} className="w-full h-full object-cover" alt="preview" />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/t:opacity-100 transition-opacity flex items-center justify-center">
                                                {!initialData && <button onClick={e => { e.stopPropagation(); removeFile(i) }} className="bg-racing-red text-white p-1.5"><X size={11} /></button>}
                                            </div>
                                        </div>
                                    ))}
                                    {!initialData && <div className="aspect-square border border-dashed border-white/10 flex items-center justify-center text-white/20 hover:text-white/40 hover:border-white/25 transition-all">
                                        <Plus size={18} />
                                    </div>}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-5 p-8 text-center">
                                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}>
                                        <Camera size={48} className="text-racing-red/50" />
                                    </motion.div>
                                    <div>
                                        <p className="font-mono text-[9px] font-bold text-white/25 tracking-[0.4em] uppercase">Drop photos or click to select</p>
                                        <p className="font-mono text-[8px] text-white/12 tracking-widest uppercase mt-1">JPEG · PNG · WEBP · HEIC</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata */}
                    <div className="md:w-[45%] p-10 flex flex-col justify-between gap-8">
                        <div className="space-y-10 pt-2">
                            <div>
                                <label className="font-mono text-[8px] font-bold text-racing-red tracking-[0.4em] uppercase block mb-3">Memory Title</label>
                                <input value={caption} onChange={e => setCaption(e.target.value)}
                                    className="w-full bg-transparent border-b border-white/[0.08] py-3 font-display text-3xl font-black uppercase italic outline-none focus:border-racing-red transition-colors placeholder:text-white/10"
                                    placeholder="e.g. Podium Moment" />
                            </div>
                            <div>
                                <label className="font-mono text-[8px] font-bold text-white/25 tracking-[0.4em] uppercase block mb-3">Location / Circuit</label>
                                <input value={location} onChange={e => setLocation(e.target.value)}
                                    className="w-full bg-transparent border-b border-white/[0.08] py-3 font-display text-xl font-bold uppercase outline-none focus:border-racing-red transition-colors placeholder:text-white/10"
                                    placeholder="e.g. Monaco GP" />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center border border-white/[0.05] bg-white/[0.02] px-4 py-3">
                                <span className="font-mono text-[8px] font-bold text-white/20 uppercase tracking-widest">Files ready</span>
                                <span className="font-mono text-[9px] font-bold text-white/40">{files.length} photo{files.length !== 1 ? "s" : ""}</span>
                            </div>
                            <button onClick={handleUpload} disabled={uploading || (!files.length && !initialData)}
                                className={cn("w-full py-5 font-display font-black uppercase text-xs tracking-[0.4em] transition-all duration-200 flex items-center justify-center gap-3",
                                    uploading || (!files.length && !initialData)
                                        ? "bg-white/[0.04] text-white/20 cursor-not-allowed"
                                        : "bg-racing-red text-white hover:bg-red-700 shadow-[0_0_40px_rgba(225,6,0,0.25)] hover:shadow-[0_0_60px_rgba(225,6,0,0.4)] active:scale-[0.98]")}>
                                {uploading ? (<><Loader2 size={14} className="animate-spin" /> {initialData ? "Updating..." : "Saving Memory..."}</>) : (<>{initialData ? <Edit2 size={14} /> : <Flag size={14} />} {initialData ? "Save Changes" : "Commit to Archive"}</>)}
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function GalleryClient({ email }: { email: string }) {
    const [photos, setPhotos] = useState<GalleryPhoto[]>([])
    const [loading, setLoading] = useState(true)
    const [showUpload, setShowUpload] = useState(false)
    const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null)
    const [lightbox, setLightbox] = useState<{ photos: GalleryPhoto[]; index: number } | null>(null)

    const fetchPhotos = useCallback(async () => {
        try {
            const res = await fetch("/api/gallery")
            const data = await res.json()
            if (res.ok) setPhotos(data)
        } catch (err) { console.error(err) }
        finally { setLoading(false) }
    }, [])

    useEffect(() => { fetchPhotos() }, [fetchPhotos])

    const handleEdit = useCallback((photo: GalleryPhoto) => {
        setEditingPhoto(photo)
        setShowUpload(true)
    }, [])

    const handleDelete = useCallback(async (id: string) => {
        if (!confirm("Delete this memory from the archive?")) return
        try {
            const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" })
            if (res.ok) {
                setPhotos(prev => prev.filter(p => p.id !== id))
            } else {
                const err = await res.json()
                alert(`Error: ${err.error}`)
            }
        } catch (err) {
            console.error("Delete failed:", err)
        }
    }, [])

    // Derive section data
    const featured = useMemo(() => photos.slice(0, 8), [photos])
    const recent = useMemo(() => [...photos].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 14), [photos])

    const openLightbox = useCallback((index: number, src: GalleryPhoto[]) => setLightbox({ photos: src, index }), [])

    // Scroll-based header fade
    const { scrollY } = useScroll()
    const headerOp = useTransform(scrollY, [0, 180], [1, 0])
    const headerY = useTransform(scrollY, [0, 180], [0, -40])

    return (
        <div className="relative min-h-screen bg-[#050505] text-white overflow-x-hidden" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>

            {/* ── FLOATING HEADER ── */}
            <motion.header style={{ opacity: headerOp, y: headerY }}
                className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-10 md:px-20 py-8 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
                <div className="relative flex items-center gap-5 pointer-events-auto">
                    <span className="hidden md:block font-mono text-[8px] font-bold text-white/30 uppercase tracking-widest">{photos.length} Memories</span>
                    <button onClick={() => setShowUpload(true)}
                        className="flex items-center gap-2.5 bg-racing-red text-white px-6 py-2.5 font-display font-black uppercase text-[10px] tracking-widest hover:bg-red-700 transition-all active:scale-95 shadow-[0_0_30px_rgba(225,6,0,0.35)]">
                        <Camera size={12} />
                        Add Memory
                    </button>
                </div>
            </motion.header>

            {/* ── BODY ── */}
            {loading ? (
                <div className="h-screen flex flex-col items-center justify-center gap-5">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}>
                        <Loader2 size={34} className="text-racing-red" />
                    </motion.div>
                    <span className="font-mono text-[9px] font-bold tracking-[0.5em] uppercase text-white/25">Loading Memories...</span>
                </div>
            ) : photos.length === 0 ? (
                <div className="h-screen flex flex-col items-center justify-center text-center p-8 gap-8">
                    <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                        className="w-28 h-28 border border-white/[0.07] flex items-center justify-center relative">
                        <Camera size={44} className="text-white/15" />
                        <div className="absolute inset-0 border border-racing-red/20 animate-ping" />
                    </motion.div>
                    <div>
                        <h2 className="font-display text-6xl font-black uppercase italic text-white/20 mb-3 tracking-tighter">No Memories Yet</h2>
                        <p className="font-mono text-[9px] text-white/15 uppercase tracking-[0.3em] max-w-xs mx-auto">Be the first to commit a memory to the archive</p>
                    </div>
                    <button onClick={() => setShowUpload(true)}
                        className="flex items-center gap-3 bg-racing-red text-white px-10 py-4 font-display font-black uppercase text-sm tracking-widest hover:bg-red-700 transition-all active:scale-95">
                        <Camera size={16} /> Add First Memory
                    </button>
                </div>
            ) : (
                <>
                    {/* Hero */}
                    <HeroCarousel photos={featured} onOpen={i => openLightbox(i, featured)} onEdit={handleEdit} onDelete={handleDelete} />

                    {/* Content sections */}
                    <div className="flex flex-col gap-24 py-24">

                        <FilmstripCarousel photos={recent} onOpen={openLightbox} onEdit={handleEdit} onDelete={handleDelete} title="Latest Memories" />

                        {/* Divider */}
                        <FadeUp className="px-10 md:px-20">
                            <div className="flex items-center gap-6">
                                <div className="flex-1 h-px bg-white/[0.04]" />
                                <div className="flex items-center gap-3">
                                    <div className="w-1.5 h-1.5 bg-racing-red rotate-45" />
                                    <span className="font-mono text-[8px] font-bold text-white/15 uppercase tracking-[0.5em]">Full Archive</span>
                                    <div className="w-1.5 h-1.5 bg-racing-red rotate-45" />
                                </div>
                                <div className="flex-1 h-px bg-white/[0.04]" />
                            </div>
                        </FadeUp>

                        <MasonryGrid photos={photos} onOpen={openLightbox} onEdit={handleEdit} onDelete={handleDelete} />
                    </div>
                </>
            )}

            {/* ── MODALS ── */}
            <AnimatePresence>
                {showUpload && (
                    <UploadModal
                        initialData={editingPhoto}
                        onClose={() => { setShowUpload(false); setEditingPhoto(null) }}
                        onSuccess={async () => { setShowUpload(false); setEditingPhoto(null); await fetchPhotos() }}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {lightbox && (
                    <Lightbox
                        photos={lightbox.photos}
                        index={lightbox.index}
                        onClose={() => setLightbox(null)}
                        onNav={i => setLightbox(prev => prev ? { ...prev, index: i } : null)}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                )}
            </AnimatePresence>

            {/* ── GLOBAL STYLES ── */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,300;0,400;0,700;0,900;1,700;1,900&family=Share+Tech+Mono&display=swap');

                :root {
                    --racing-red: #E10600;
                    --font-display: 'Barlow Condensed', sans-serif;
                    --font-mono: 'Share Tech Mono', monospace;
                }

                .font-display { font-family: var(--font-display); }
                .font-mono    { font-family: var(--font-mono); }

                .text-racing-red   { color: var(--racing-red); }
                .bg-racing-red     { background-color: var(--racing-red); }
                .border-racing-red { border-color: var(--racing-red); }
                .fill-racing-red   { fill: var(--racing-red); }
                .text-steel        { color: #555; }

                /* hide scrollbar in filmstrip */
                .filmstrip-track::-webkit-scrollbar { display: none; }

                ::-webkit-scrollbar       { width: 3px; }
                ::-webkit-scrollbar-track { background: #050505; }
                ::-webkit-scrollbar-thumb { background: var(--racing-red); }

                ::selection { background: var(--racing-red); color: #fff; }

                .line-clamp-2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                @keyframes scale-108 { to { transform: scale(1.08); } }
                .group-hover\/m\:scale-108:hover { transform: scale(1.08); }
            `}</style>
        </div>
    )
}