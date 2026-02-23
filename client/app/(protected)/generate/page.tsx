"use client"

import { useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Mic, MicOff, Loader2, Sparkles, Send, Plane } from "lucide-react"

type FlowState = "input" | "generating" | "saving" | "redirecting"

export default function Audio2TextPage() {
  const [transcript, setTranscript] = useState("")
  const [listening, setListening] = useState(false)
  const [flowState, setFlowState] = useState<FlowState>("input")
  const recognitionRef = useRef<any>(null)
  const router = useRouter()

  const startListening = useCallback(() => {
    const SR =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition
        : null

    if (!SR) {
      toast.error("Speech Recognition is not supported in this browser")
      return
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch { }
      recognitionRef.current = null
    }

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = "en-US"

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join("")
      setTranscript(text)
    }

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error)
      if (event.error === "not-allowed") {
        toast.error("Microphone access denied. Please allow mic permission.")
      } else if (event.error === "no-speech") {
        toast.error("No speech detected. Try again.")
      } else {
        toast.error(`Speech recognition error: ${event.error}`)
      }
      recognitionRef.current = null
      setListening(false)
    }

    recognition.onend = () => {
      recognitionRef.current = null
      setListening(false)
    }

    try {
      recognition.start()
      recognitionRef.current = recognition
      setListening(true)
    } catch (err: any) {
      console.error("Failed to start recognition:", err)
      toast.error("Could not start speech recognition")
      setListening(false)
    }
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch { }
      recognitionRef.current = null
    }
    setListening(false)
  }, [])

  const generatePlan = async () => {
    if (!transcript.trim()) {
      toast.error("Type or speak your trip idea first")
      return
    }

    if (listening) stopListening()

    try {
      // Step 1: Generate plan from AI (mock)
      setFlowState("generating")
      const genRes = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: transcript }),
      })

      if (!genRes.ok) {
        const err = await genRes.json()
        throw new Error(err.error || "Failed to generate plan")
      }

      const tripJson = await genRes.json()

      // Step 2: Push to database
      setFlowState("saving")
      const createRes = await fetch("/api/trips/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tripJson),
      })

      if (!createRes.ok) {
        const err = await createRes.json()
        throw new Error(err.error || "Failed to save trip")
      }

      const { tripId } = await createRes.json()

      if (!tripId) throw new Error("No trip ID returned")

      // Step 3: Redirect to trip itinerary
      setFlowState("redirecting")
      toast.success("Trip created! Redirecting...")

      await new Promise((r) => setTimeout(r, 800))
      router.push(`/trips/${tripId}/itinerary`)
    } catch (error: any) {
      toast.error(error.message || "Something went wrong")
      setFlowState("input")
    }
  }

  // ── LOADING STATES ──
  if (flowState !== "input") {
    const stages = [
      { key: "generating", label: "GENERATING ITINERARY", sub: "AI is crafting your perfect trip plan..." },
      { key: "saving", label: "SAVING TO DATABASE", sub: "Storing your trip data securely..." },
      { key: "redirecting", label: "LAUNCHING TRIP", sub: "Preparing your itinerary view..." },
    ]
    const currentIdx = stages.findIndex((s) => s.key === flowState)

    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8 px-4">
        {/* Animated plane icon */}
        <div className="relative">
          <div className="w-24 h-24 border-2 border-racing-red/20 flex items-center justify-center">
            <Plane className="w-10 h-10 text-racing-red animate-pulse" />
          </div>
          <div className="absolute inset-0 border-2 border-racing-red/30 animate-ping" />
          {/* Speed lines */}
          <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex flex-col gap-2">
            <div className="w-12 h-[2px] bg-gradient-to-r from-transparent to-racing-red/60 animate-pulse" />
            <div className="w-8 h-[2px] bg-gradient-to-r from-transparent to-gold/40 animate-pulse [animation-delay:200ms]" />
            <div className="w-10 h-[2px] bg-gradient-to-r from-transparent to-racing-red/40 animate-pulse [animation-delay:400ms]" />
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex flex-col items-center gap-6">
          {stages.map((stage, idx) => (
            <div key={stage.key} className="flex items-center gap-3">
              <div
                className={`w-3 h-3 border-2 transition-all duration-500 ${idx < currentIdx
                    ? "bg-racing-red border-racing-red"
                    : idx === currentIdx
                      ? "border-racing-red animate-pulse"
                      : "border-steel/30"
                  }`}
              />
              <span
                className={`font-display text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${idx <= currentIdx ? "text-white-smoke" : "text-steel/40"
                  }`}
              >
                {stage.label}
              </span>
              {idx < currentIdx && (
                <span className="text-racing-red text-xs">✓</span>
              )}
              {idx === currentIdx && (
                <Loader2 className="w-3 h-3 text-racing-red animate-spin" />
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-steel tracking-wider text-center max-w-xs">
          {stages[currentIdx]?.sub}
        </p>
      </div>
    )
  }

  // ── INPUT STATE ──
  return (
    <div className="py-8 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <p className="eyebrow">Trip Planner</p>
        <h1 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white-smoke leading-none">
          Plan Your <span className="text-racing-red">Journey</span>
        </h1>
        <p className="text-sm text-steel mt-2 max-w-lg">
          Describe your dream trip using voice or text. Our AI will generate a
          complete itinerary with routes, accommodations, and activities.
        </p>
      </div>

      <div className="h-[3px] w-12 bg-gold" />

      {/* Input area */}
      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="e.g. Plan a 4-day Golden Triangle trip for 2 people covering Delhi, Agra, and Jaipur..."
            rows={5}
            className="w-full bg-carbon-light border-2 border-steel/20 p-5 pr-14
                 text-white-smoke text-sm font-body placeholder:text-steel/40
                 resize-none transition-all duration-200
                 focus:border-racing-red focus:outline-none
                 focus:shadow-[0_0_20px_rgba(225,6,0,0.15)]"
          />
          <span className="absolute bottom-3 right-3 font-display text-[9px] tracking-[0.2em] text-steel/40">
            {transcript.length}
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={listening ? stopListening : startListening}
            className={`relative flex items-center gap-2 px-5 py-3 border transition-all duration-300
                 font-display text-xs font-bold uppercase tracking-[0.2em]
                 ${listening
                ? "border-racing-red bg-racing-red/10 text-racing-red"
                : "border-steel/20 bg-carbon-mid text-steel hover:border-racing-red/40 hover:text-racing-red"
              }`}
          >
            {listening ? (
              <>
                <MicOff className="w-4 h-4" />
                Stop
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-racing-red animate-pulse" />
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                Voice Input
              </>
            )}
          </button>

          <button
            onClick={generatePlan}
            disabled={!transcript.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-racing-red text-white-smoke
                 border border-racing-red font-display text-xs font-bold uppercase tracking-[0.2em]
                 hover:bg-red-dim transition-all duration-300
                 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-racing-red"
          >
            <Sparkles className="w-4 h-4" />
            Generate Itinerary
          </button>

          {transcript && (
            <button
              onClick={() => setTranscript("")}
              className="flex items-center gap-2 px-4 py-3 border border-steel/10
                   font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-steel
                   hover:border-steel/30 hover:text-steel-light transition-all duration-200"
            >
              Clear
            </button>
          )}
        </div>

        {/* Recording indicator */}
        {listening && (
          <div className="flex items-center gap-2 px-4 py-2 border border-racing-red/20 bg-racing-red/5">
            <span className="w-2 h-2 bg-racing-red animate-pulse" />
            <span className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-racing-red">
              Listening — speak your trip idea...
            </span>
          </div>
        )}
      </div>

      {/* Quick examples */}
      <div className="pt-4">
        <p className="font-display text-[10px] font-semibold tracking-[0.25em] uppercase text-steel/50 mb-3">
          Try saying
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            "Plan a weekend trip to Goa for 4 friends",
            "3-day Golden Triangle tour with budget hotels",
            "Romantic Shimla-Manali honeymoon trip",
          ].map((example) => (
            <button
              key={example}
              onClick={() => setTranscript(example)}
              className="flex items-center gap-1.5 px-3 py-2 border border-steel/10 bg-carbon-mid/50
                   text-[11px] text-steel hover:border-gold/30 hover:text-gold
                   transition-all duration-200"
            >
              <Send className="w-3 h-3" />
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}