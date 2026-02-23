import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")

  if (!code) {
    return NextResponse.redirect(`${origin}/login`)
  }

  const cookieStore = await cookies()

  // ✅ Create ONE response object
  const response = NextResponse.redirect(`${origin}/generate`)

  const supabase = await createSupabaseServerClient();
  
  // ✅ Exchange code for session (this sets cookies)
  await supabase.auth.exchangeCodeForSession(code)

  return response
}
