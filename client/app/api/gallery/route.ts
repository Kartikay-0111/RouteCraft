import { NextRequest, NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

// GET — fetch all gallery photos (newest first)
export async function GET() {
    try {
        const supabase = await createSupabaseServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { data: photos, error } = await supabase
            .from("gallery_photos")
            .select("*")
            .order("created_at", { ascending: false })

        if (error) {
            console.error("Gallery GET error:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(photos ?? [])
    } catch (err) {
        console.error("Unexpected Gallery GET error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}

// POST — upload a new photo
export async function POST(req: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const formData = await req.formData()
        const file = formData.get("file") as File
        const caption = (formData.get("caption") as string) || ""
        const location = (formData.get("location") as string) || ""

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 })
        }

        if (!file.type.startsWith("image/")) {
            return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 })
        }

        // Upload to Supabase Storage
        const ext = file.name.split(".").pop()
        const storagePath = `${user.id}/${Date.now()}.${ext}`

        const { error: uploadError } = await supabase.storage
            .from("gallery")
            .upload(storagePath, file, { upsert: false })

        if (uploadError) {
            console.error("Gallery upload error:", uploadError)
            return NextResponse.json({ error: uploadError.message }, { status: 500 })
        }

        // Get public URL
        const { data: urlData } = supabase.storage
            .from("gallery")
            .getPublicUrl(storagePath)

        const authorName = user.email?.split("@")[0] ?? "User"

        // Insert into DB
        const { data, error } = await supabase
            .from("gallery_photos")
            .insert({
                user_id: user.id,
                author_name: authorName,
                image_url: urlData.publicUrl,
                storage_path: storagePath,
                caption,
                location,
            })
            .select()
            .single()

        if (error) {
            console.error("Gallery DB insert error:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json(data)
    } catch (err) {
        console.error("Unexpected Gallery POST error:", err)
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error" },
            { status: 500 }
        )
    }
}
