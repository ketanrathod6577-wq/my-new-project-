"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function toggleSavedProperty(propertyId: string, returnTo = "/saved") {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "student") {
    redirect(returnTo + (returnTo.includes("?") ? "&" : "?") + "error=" + encodeURIComponent("Only student accounts can save properties."));
  }

  const existing = await supabase
    .from("saved_properties")
    .select("property_id")
    .eq("student_id", user.id)
    .eq("property_id", propertyId)
    .maybeSingle();

  if (existing.data) {
    await supabase
      .from("saved_properties")
      .delete()
      .eq("student_id", user.id)
      .eq("property_id", propertyId);
  } else {
    await supabase
      .from("saved_properties")
      .insert({ student_id: user.id, property_id: propertyId });
  }

  revalidatePath("/saved");
  revalidatePath("/browse");
}

export async function submitEnquiry(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/browse");

  const propertyId = String(formData.get("propertyId") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  const returnTo = String(formData.get("returnTo") ?? `/browse/${propertyId}`);

  if (!propertyId || message.length < 10 || message.length > 3000) {
    redirect(returnTo + (returnTo.includes("?") ? "&" : "?") + "error=" + encodeURIComponent("Write a message between 10 and 3000 characters."));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "student") {
    redirect(returnTo + (returnTo.includes("?") ? "&" : "?") + "error=" + encodeURIComponent("Only student accounts can send enquiries."));
  }

  const { error } = await supabase
    .from("enquiries")
    .insert({ student_id: user.id, property_id: propertyId, message });

  if (error) {
    redirect(returnTo + (returnTo.includes("?") ? "&" : "?") + "error=" + encodeURIComponent(error.message));
  }

  redirect(returnTo + (returnTo.includes("?") ? "&" : "?") + "notice=" + encodeURIComponent("Your enquiry was sent to the property owner."));
}
