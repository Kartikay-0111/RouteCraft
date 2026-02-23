"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function NotFoundPage() {
  const router = useRouter()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-carbon text-center px-6">
      {/* Ghost number */}
      <span className="font-display font-black text-[clamp(120px,20vw,280px)] leading-none text-transparent select-none" style={{ WebkitTextStroke: "1.5px rgba(225,6,0,0.15)" }}>
        404
      </span>

      <div className="space-y-4 -mt-8">
        <h2 className="font-display font-black text-3xl uppercase tracking-tight text-white-smoke">
          Page Not Found
        </h2>
        <p className="text-steel-light max-w-md text-sm leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
      </div>

      <div className="flex gap-4">
        <Button
          onClick={() => router.back()}
          className="rounded-none font-display font-bold uppercase tracking-widest bg-racing-red text-white-smoke hover:bg-red-dim px-8 py-3.5"
        >
          Go Back
        </Button>

        <Button
          variant="outline"
          onClick={() => router.push("/")}
          className="rounded-none font-display font-bold uppercase tracking-widest bg-transparent text-steel border-steel/40 hover:text-white-smoke hover:border-racing-red px-8 py-3.5"
        >
          Go Home
        </Button>
      </div>
    </div>
  )
}
