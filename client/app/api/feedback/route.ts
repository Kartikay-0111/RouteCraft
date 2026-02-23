import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

// GET — fetch all feedbacks (newest first)
export async function GET() {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch all feedbacks
    const { data: feedbacks, error } = await supabase
        .from("feedbacks")
        .select("*")
        .order("created_at", { ascending: false })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(feedbacks ?? [])
}

// POST — create a new feedback
export async function POST(req: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await req.json()
        const { title, body: feedbackBody, rating, category, destination, sentiment } = body

        if (!title || !feedbackBody || !rating) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
        }

        const authorName = user.email?.split("@")[0] ?? "User"
        const authorAvatar = authorName.substring(0, 2).toUpperCase()

        const { data, error } = await supabase
            .from("feedbacks")
            .insert({
                user_id: user.id,
                title,
                body: feedbackBody,
                rating,
                category: category || "Adventure",
                destination: destination || "",
                sentiment: sentiment || "neutral",
                likes: 0,
            })
            .select()
            .single()

        if (error) {
            console.error("Supabase INSERT error:", JSON.stringify(error, null, 2))
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ ...data, liked: false })
    } catch (err) {
        console.error("Unexpected POST /api/feedback error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}
