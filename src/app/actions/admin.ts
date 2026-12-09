"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function requireAdmin(supabase: any) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/admin");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");
  return user;
}

export async function reviewProperty(propertyId: string, status: "approved" | "rejected") {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const admin = await requireAdmin(supabase);

  const { error } = await supabase
    .from("properties")
    .update({ status })
    .eq("id", propertyId);

  if (error) redirect(`/admin?error=${encodeURIComponent(error.message)}`);

  await supabase
    .from("verification_requests")
    .update({
      status,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("property_id", propertyId)
    .eq("status", "pending");

  revalidatePath("/admin");
  revalidatePath("/owner");
  revalidatePath("/browse");
  redirect(`/admin?notice=${encodeURIComponent(`Listing ${status}.`)}`);
}
