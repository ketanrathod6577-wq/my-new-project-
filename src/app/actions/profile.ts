"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/profile");

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const college = String(formData.get("college") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const phonePattern = /^[+\d\s().-]*$/;

  if (fullName.length < 2 || fullName.length > 100 || phone.length > 30 || !phonePattern.test(phone)
    || college.length > 160 || city.length > 100) {
    redirect("/profile?error=" + encodeURIComponent("Check your details: name, phone, college or city is invalid or too long."));
  }

  const { error } = await supabase.from("profiles").update({
    full_name: fullName,
    phone: phone || null,
    college: college || null,
    city: city || null,
    updated_at: new Date().toISOString(),
  }).eq("id", user.id);
  if (error) redirect("/profile?error=" + encodeURIComponent("Could not save your profile. Please try again."));

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/owner");
  redirect("/profile?notice=" + encodeURIComponent("Your profile has been updated."));
}
