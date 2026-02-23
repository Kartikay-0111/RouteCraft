import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();

  // Get logged in user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch profile
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, bio, dob, avatar_url, primary_interest, energy_level")
    .eq("id", user.id)
    .single();

  if (error && error.code !== "PGRST116") {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    profile ?? {
      full_name: null,
      bio: null,
      dob: null,
      avatar_url: null,
      primary_interest: null,
      energy_level: null,
    }
  );
}

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();

  // Get logged in user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { full_name, bio, dob, avatar_url, primary_interest, energy_level } = body;

  // Upsert profile
  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email, // required column
      full_name,
      bio,
      dob,
      avatar_url,
      primary_interest,
      energy_level,
    },
    {
      onConflict: "id",
    }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
