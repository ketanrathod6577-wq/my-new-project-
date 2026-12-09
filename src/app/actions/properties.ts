"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/-+/g, "-");
}

export async function createProperty(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/owner/properties/new");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") redirect("/dashboard?error=" + encodeURIComponent("Owner access is required."));

  const name = String(formData.get("name") ?? "").trim();
  const accommodationType = String(formData.get("accommodationType") ?? "pg") as "pg" | "hostel" | "rental";
  const genderPreference = String(formData.get("genderPreference") ?? "any") as "any" | "women" | "men";
  const monthlyRent = Number(formData.get("monthlyRent"));
  const deposit = Number(formData.get("deposit"));
  const address = String(formData.get("address") ?? "").trim();
  const locality = String(formData.get("locality") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const postalCode = String(formData.get("postalCode") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const nearbyColleges = String(formData.get("nearbyColleges") ?? "").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 20);
  const foodAvailable = formData.get("foodAvailable") === "yes";

  if (!name || name.length > 120 || !["pg", "hostel", "rental"].includes(accommodationType)
    || !["any", "women", "men"].includes(genderPreference) || !Number.isInteger(monthlyRent) || monthlyRent < 1
    || address.length < 5 || locality.length < 2 || city.length < 2 || state.length < 2 || description.length > 5000) {
    redirect("/owner/properties/new?error=" + encodeURIComponent("Please check all required property details and rent values."));
  }

  const slug = `${slugify(name)}-${crypto.randomUUID().slice(0, 8)}`;
  const { data: property, error } = await supabase.from("properties").insert({
    owner_id: user.id,
    name,
    slug,
    description,
    accommodation_type: accommodationType,
    gender_preference: genderPreference,
    monthly_rent: monthlyRent,
    deposit: Number.isFinite(deposit) && deposit >= 0 ? deposit : null,
    address,
    locality,
    city,
    state,
    postal_code: postalCode || null,
    nearby_colleges: nearbyColleges,
    food_available: foodAvailable,
    status: "pending",
  }).select("id").single();

  if (error || !property) {
    redirect("/owner/properties/new?error=" + encodeURIComponent(error?.message ?? "Could not create the property."));
  }

  const { error: verificationError } = await supabase.from("verification_requests").insert({
    property_id: property.id,
    owner_id: user.id,
    status: "pending",
  });
  if (verificationError) {
    await supabase.from("properties").delete().eq("id", property.id).eq("owner_id", user.id);
    redirect("/owner/properties/new?error=" + encodeURIComponent("Could not create a verification request. Please try again."));
  }

  revalidatePath("/owner");
  redirect("/owner?notice=" + encodeURIComponent("Property submitted successfully and awaiting verification."));
}

export async function updateProperty(propertyId: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/owner/properties/${propertyId}`);

  const name = String(formData.get("name") ?? "").trim();
  const monthlyRent = Number(formData.get("monthlyRent"));
  const description = String(formData.get("description") ?? "").trim();
  if (!propertyId || !name || name.length > 120 || !Number.isInteger(monthlyRent) || monthlyRent < 1 || description.length > 5000) {
    redirect(`/owner/properties/${propertyId}?error=` + encodeURIComponent("Please provide a valid name, rent and description."));
  }

  const { error } = await supabase.rpc("resubmit_property", {
    p_property_id: propertyId,
    p_name: name,
    p_monthly_rent: monthlyRent,
    p_description: description,
  });
  if (error) redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/owner");
  revalidatePath(`/owner/properties/${propertyId}`);
  revalidatePath("/browse");
  redirect("/owner?notice=" + encodeURIComponent("Listing updated and moved to pending review."));
}
