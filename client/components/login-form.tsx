"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        router.push("/generate")
        router.refresh()
      }
    }
    checkUser()
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      toast.error("Please fill all fields")
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }

    toast.success("Logged in successfully")
    router.push("/generate")
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0 rounded-none bg-carbon-mid border-steel/15 shadow-none">
        <CardContent className="grid p-0 md:grid-cols-2">
          {/* FORM SIDE */}
          <form onSubmit={handleLogin} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="font-display text-2xl font-black uppercase tracking-wider text-white-smoke">
                  Welcome Back
                </h1>
                <p className="font-display text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-steel">
                  Login to your account
                </p>
              </div>

              <div className="h-[3px] w-12 bg-gold mx-auto" />

              <Field>
                <FieldLabel className="font-display text-[0.67rem] font-semibold tracking-[0.2em] uppercase text-steel">
                  Email
                </FieldLabel>
                <Input
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="rounded-none bg-white/[0.03] border-steel/30 text-white-smoke font-body focus-visible:ring-0 focus-visible:border-racing-red placeholder:text-steel/50"
                />
              </Field>

              <Field>
                <FieldLabel className="font-display text-[0.67rem] font-semibold tracking-[0.2em] uppercase text-steel">
                  Password
                </FieldLabel>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="rounded-none bg-white/[0.03] border-steel/30 text-white-smoke font-body focus-visible:ring-0 focus-visible:border-racing-red placeholder:text-steel/50"
                />
              </Field>

              <Field>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-none font-display font-bold uppercase tracking-widest bg-racing-red text-white-smoke hover:bg-red-dim px-8 py-3.5"
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Field>

              <FieldSeparator>Or continue with</FieldSeparator>

              <Field>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-none font-display font-bold uppercase tracking-widest bg-transparent text-steel border-steel/40 hover:text-white-smoke hover:border-racing-red"
                  onClick={handleGoogle}
                >
                  Continue with Google
                </Button>
              </Field>

              <FieldDescription className="text-center text-sm text-steel">
                Don&apos;t have an account?{" "}
                <a href="/signup" className="text-racing-red hover:text-gold transition-colors">
                  Sign up
                </a>
              </FieldDescription>
            </FieldGroup>
          </form>

          {/* IMAGE SIDE — carbon gradient */}
          <div className="bg-carbon-light relative hidden md:flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-racing-red/5 via-transparent to-gold/5" />
            <span className="font-display font-black text-[clamp(80px,12vw,160px)] uppercase leading-none text-transparent select-none" style={{ WebkitTextStroke: "1px rgba(225,6,0,0.08)" }}>
              GO
            </span>
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center text-xs text-steel">
        By continuing, you agree to our Terms & Privacy Policy.
      </FieldDescription>
    </div>
  )
}