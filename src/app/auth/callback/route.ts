import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("This confirmation link is invalid or expired."), request.url));

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("Supabase is not configured."), request.url));

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("This confirmation link is invalid or expired."), request.url));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("Could not verify your account session."), request.url));

  if (user.user_metadata?.account_role === "owner") {
    const { error: roleError } = await supabase.rpc("request_owner_role");
    if (roleError) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("Email confirmed, but owner access could not be enabled. Contact support."), request.url));
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const requestedNext = safeNextPath(request.nextUrl.searchParams.get("next"));
  const destination = profile?.role === "admin" ? "/admin" : profile?.role === "owner" ? "/owner" : requestedNext ?? "/dashboard";
  return NextResponse.redirect(new URL(destination, request.url));
}
