import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path")?.trim();
  if (!path || path.includes("..")) return new NextResponse("Invalid image path", { status: 400 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return new NextResponse("Supabase is not configured", { status: 503 });

  const { data, error } = await supabase.storage.from("property-images").download(path);
  if (error || !data) return new NextResponse("Image not found", { status: 404 });

  const blob = data;
  const contentType = blob.type || "application/octet-stream";
  return new NextResponse(blob, {
    status: 200,
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600" },
  });
}
