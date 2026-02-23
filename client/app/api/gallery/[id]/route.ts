import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

// DELETE — delete a gallery photo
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

        // Get the photo to find storage path
        const { data: photo, error: fetchError } = await supabase
            .from("gallery_photos")
            .select("*")
            .eq("id", id)
            .single()

        if (fetchError || !photo) {
            return NextResponse.json({ error: "Photo not found" }, { status: 404 })
        }

        // Delete from storage
        if (photo.storage_path) {
            await supabase.storage
                .from("gallery")
                .remove([photo.storage_path])
        }

        // Delete from DB
        const { error: deleteError, count } = await supabase
            .from("gallery_photos")
            .delete({ count: 'exact' })
            .eq("id", id)

        if (deleteError) {
            return NextResponse.json({ error: deleteError.message }, { status: 500 })
        }

        if (count === 0) {
            return NextResponse.json({ error: "No record deleted. RLS or ownership check failed." }, { status: 403 })
        }

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error("Gallery delete error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}

// PATCH — update memory details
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

        const { caption, location } = await req.json()

        const { data, error } = await supabase
            .from("gallery_photos")
            .update({
                caption,
                location,
            })
            .eq("id", id)
            .select()

        if (error) {
            console.error("Gallery PATCH error:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        if (!data || data.length === 0) {
            return NextResponse.json({ error: "Photo not found or update failed" }, { status: 404 })
        }

        return NextResponse.json(data[0])
    } catch (err) {
        console.error("Gallery PATCH error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}
