// middleware.ts
import {createSupabaseServerClient} from "@/lib/supabase/server"
import { NextResponse, type NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  // console.log("MIDDLEWARE RUNNING")
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = await createSupabaseServerClient();

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const protectedRoutes = ["/dashboard"]
  const authRoutes = ["/login", "/signup"]

  const isProtected = protectedRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  )

  const isAuthRoute = authRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  )

  if (!user && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (user && isAuthRoute) {
    return NextResponse.redirect(new URL("/generate", request.url))
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
