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
  await requireAdmin(supabase);

  if (!propertyId || !["approved", "rejected"].includes(status)) {
    redirect("/admin?error=" + encodeURIComponent("Invalid listing review request."));
  }

  const { error } = await supabase.rpc("review_property", {
    p_property_id: propertyId,
    p_status: status,
  });

  if (error) redirect(`/admin?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/admin");
  revalidatePath("/owner");
  revalidatePath("/browse");
  redirect(`/admin?notice=${encodeURIComponent(`Listing ${status}.`)}`);
}
