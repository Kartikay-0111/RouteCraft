import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

// DELETE — remove a feedback
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient()
        const { data: { user } } = await supabase.auth.getUser()
        const { id } = await params

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        console.log(`[AUTH DEBUG] User session ID: ${user.id}`)
        console.log(`[API] Attempting to delete feedback with ID: ${id}`)

        // Use count: 'exact' to see if anything happened
        const { error, count } = await supabase
            .from("feedbacks")
            .delete({ count: 'exact' })
            .eq("id", id)

        if (error) {
            console.error("[API] Supabase DELETE error:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        console.log(`[API] Delete result count: ${count}`)

        if (count === 0) {
            // This usually means RLS or the ID doesn't exist
            return NextResponse.json({
                error: "No record deleted. This might be due to row-level security (RLS) or the record doesn't exist.",
                count
            }, { status: 403 })
        }

        return NextResponse.json({ success: true, count })
    } catch (err) {
        console.error("[API] Unexpected DELETE error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}

// PATCH — update a feedback
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createSupabaseServerClient()
        const { data: { user } } = await supabase.auth.getUser()
        const { id } = await params

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await req.json()
        const { title, body: feedbackBody, rating, category, destination, sentiment } = body

        // Removed user_id check to allow global operations as requested
        const { data, error } = await supabase
            .from("feedbacks")
            .update({
                title,
                body: feedbackBody,
                rating,
                category,
                destination,
                sentiment,
            })
            .eq("id", id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}
