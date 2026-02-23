import { NextResponse } from "next/server";
import { createSupabaseServerClient} from "@/lib/supabase/server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createSupabaseServerClient();
  const { id } = await params;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const fileId = id;
  // console.log("Delete request for file ID:", fileId, "by user ID:", user.id);

  // Get file first
  const { data: file } = await supabase
    .from("user_files")
    .select("*")
    .eq("id", fileId)
    .eq("user_id", user.id)
    .single();

  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Delete from storage
  await supabase.storage
  .from("documents")
  .remove([file.path]);

  // Delete from DB
  await supabase
    .from("user_files")
    .delete()
    .eq("id", fileId)
    .eq("user_id", user.id);

  return NextResponse.json({ success: true });
}
