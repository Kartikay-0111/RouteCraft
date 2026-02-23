"use client";

import Link from "next/link"
import dynamic from "next/dynamic"

const Globe3D = dynamic(
  () => import("@/components/ui/3d-globe").then((mod) => mod.Globe3D),
  { ssr: false }
);

const GLOBE_MARKERS = [
  { lat: 48.8566, lng: 2.3522, src: "https://flagcdn.com/w40/fr.png", label: "Paris" },
  { lat: 35.6762, lng: 139.6503, src: "https://flagcdn.com/w40/jp.png", label: "Tokyo" },
  { lat: 40.7128, lng: -74.006, src: "https://flagcdn.com/w40/us.png", label: "New York" },
  { lat: -33.8688, lng: 151.2093, src: "https://flagcdn.com/w40/au.png", label: "Sydney" },
  { lat: 19.076, lng: 72.8777, src: "https://flagcdn.com/w40/in.png", label: "Mumbai" },
  { lat: -22.9068, lng: -43.1729, src: "https://flagcdn.com/w40/br.png", label: "Rio" },
  { lat: 51.5074, lng: -0.1278, src: "https://flagcdn.com/w40/gb.png", label: "London" },
  { lat: 1.3521, lng: 103.8198, src: "https://flagcdn.com/w40/sg.png", label: "Singapore" },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-carbon text-white-smoke">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 h-[68px] bg-carbon/85 backdrop-blur-xl backdrop-saturate-150 border-b-2 border-racing-red px-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
        >
          <img src="/logo.png" alt="RouteCraft Logo" className="w-8 h-8 object-contain" />
          <span className="font-display font-black text-2xl uppercase tracking-widest text-white-smoke">
            RouteCraft<span className="text-racing-red">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/login"
            className="font-display text-xs font-semibold tracking-[0.15em] uppercase text-steel hover:text-white-smoke transition-colors duration-250"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="font-display text-xs font-bold tracking-[0.15em] uppercase bg-racing-red text-white-smoke px-6 py-2.5 relative overflow-hidden group transition-colors duration-250 hover:bg-red-dim"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative bg-carbon min-h-[90vh] flex items-center px-16 pt-16 pb-28 overflow-hidden">
        {/* Left red accent bar */}
        <div className="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-transparent via-racing-red to-transparent" />

        {/* Speed lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[
            { top: "18%", width: "60%", delay: "0s", dur: "2.4s" },
            { top: "35%", width: "40%", delay: "0.6s", dur: "2.1s" },
            { top: "52%", width: "70%", delay: "1.2s", dur: "2.7s" },
            { top: "68%", width: "35%", delay: "1.8s", dur: "2.0s" },
            { top: "82%", width: "55%", delay: "0.3s", dur: "2.5s" },
          ].map((l, i) => (
            <span
              key={i}
              className="absolute h-px bg-gradient-to-r from-transparent via-racing-red/35 to-transparent"
              style={{
                top: l.top,
                width: l.width,
                animationDelay: l.delay,
                animationDuration: l.dur,
                animation: `speedLine ${l.dur} ${l.delay} linear infinite`,
              }}
            />
          ))}
        </div>

        {/* Ghost text */}
        <span className="absolute right-[-40px] top-1/2 -translate-y-1/2 font-display font-black text-[clamp(200px,30vw,420px)] uppercase leading-none select-none pointer-events-none text-transparent" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.04)" }}>
          GO
        </span>

        {/* Two-column layout: Text + Globe */}
        <div className="relative z-10 flex w-full items-center gap-8">
          {/* Left: Text content */}
          <div className="flex-1 min-w-0">
            <p className="font-display text-[0.74rem] font-semibold tracking-[0.3em] uppercase text-racing-red flex items-center gap-3 mb-6">
              <span className="block w-8 h-px bg-racing-red" />
              Collaborative Trip Planning
            </p>

            <h1 className="font-display font-black uppercase text-[clamp(3rem,7vw,7rem)] leading-[0.88] tracking-tight text-white-smoke mb-8">
              Plan Your
              <span className="block text-racing-red">Next Trip</span>
              <span className="block text-transparent" style={{ WebkitTextStroke: "1.5px #F5F5F5" }}>Together</span>
            </h1>

            <p className="text-[1.05rem] text-steel-light max-w-[520px] leading-[1.7] mb-12">
              Real-time collaboration. Smart itineraries. Group chat. Activity proposals. Everything your travel crew needs in one workspace.
            </p>

            <div className="flex gap-4 flex-wrap">
              <Link
                href="/signup"
                className="font-display font-bold text-[0.82rem] tracking-[0.18em] uppercase px-11 py-5 relative overflow-hidden bg-racing-red text-white-smoke hover:bg-red-dim transition-all duration-250 active:scale-[0.97]"
              >
                Start Planning →
              </Link>
              <Link
                href="/login"
                className="font-display font-bold text-[0.82rem] tracking-[0.18em] uppercase px-11 py-5 bg-transparent text-steel border border-steel/40 hover:text-white-smoke hover:border-racing-red transition-all duration-250 active:scale-[0.97]"
              >
                Sign In
              </Link>
            </div>

            {/* Stats bar */}
            <div className="flex gap-12 mt-20 pt-12 border-t border-white/[0.06]">
              {[
                { val: "∞", label: "Destinations" },
                { val: "24/7", label: "Real-Time" },
                { val: "100", sup: "%", label: "Collaborative" },
              ].map(({ val, sup, label }) => (
                <div key={label}>
                  <span className="font-display font-black text-[3rem] text-white-smoke leading-none block">
                    {val}
                    {sup && <span className="text-racing-red">{sup}</span>}
                  </span>
                  <span className="font-display text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-steel mt-1.5 block">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D Globe */}
          <div className="hidden lg:block flex-1 min-w-0">
            <Globe3D
              markers={GLOBE_MARKERS}
              className="h-[600px] w-full"
              config={{
                radius: 2,
                autoRotateSpeed: 0.4,
                showAtmosphere: true,
                atmosphereColor: "#E10600",
                atmosphereIntensity: 0.35,
                atmosphereBlur: 3,
                showWireframe: true,
                wireframeColor: "#E10600",
                ambientIntensity: 0.7,
                pointLightIntensity: 1.8,
                enableZoom: false,
                enablePan: false,
              }}
            />
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <div className="h-px w-full bg-racing-red opacity-15" />
      <section className="bg-carbon py-24 px-16">
        <div className="max-w-screen-xl mx-auto">
          <p className="eyebrow">Features</p>
          <h2 className="section-title">
            Everything You <em>Need</em>
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {[
              {
                label: "Real-Time Chat",
                title: "Group Messaging",
                desc: "Discuss plans, share ideas, and coordinate with your travel crew in real-time with instant messaging.",
              },
              {
                label: "Smart Itineraries",
                title: "Day-by-Day Planning",
                desc: "Build detailed itineraries with stops, activities, accommodations, and travel segments — all in one place.",
              },
              {
                label: "Activity Proposals",
                title: "Democratic Planning",
                desc: "Members suggest changes, planners approve or reject. Every voice is heard, every decision is tracked.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="relative bg-carbon-mid border border-steel/15 overflow-hidden transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-racing-red/40 before:absolute before:top-0 before:left-0 before:w-full before:h-0.5 before:bg-racing-red before:scale-x-0 before:origin-left before:transition-transform before:duration-400 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-x-100"
              >
                <div className="p-7 pt-6">
                  <p className="font-display text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-steel mb-1">
                    {card.label}
                  </p>
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-white-smoke mb-3 leading-tight">
                    {card.title}
                  </h3>
                  <p className="text-steel-light text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <div className="h-px w-full bg-racing-red opacity-15" />
      <footer className="bg-carbon border-t border-steel/10 py-8 px-16 text-center">
        <p className="font-display text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-steel">
          Built with Next.js + Supabase + shadcn/ui
        </p>
      </footer>
    </main>
  )
}
