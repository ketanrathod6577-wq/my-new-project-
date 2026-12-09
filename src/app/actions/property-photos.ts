"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function uploadPropertyPhoto(propertyId: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/owner/properties/${propertyId}`);

  const { data: property } = await supabase
    .from("properties")
    .select("id")
    .eq("id", propertyId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!property) redirect("/owner?error=" + encodeURIComponent("Property not found or access denied."));

  const file = formData.get("photo") as File | null;
  if (!file || !file.size) redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent("Select a photo to upload.")}`);
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent("Only JPG, PNG and WebP images are allowed.")}`);
  if (file.size > 5 * 1024 * 1024) redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent("Photo must be smaller than 5 MB.")}`);

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const storagePath = `${user.id}/${propertyId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("property-photos")
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent(uploadError.message)}`);

  const { count } = await supabase
    .from("property_images")
    .select("id", { count: "exact", head: true })
    .eq("property_id", propertyId);

  const { error: photoError } = await supabase
    .from("property_images")
    .insert({
      property_id: propertyId,
      storage_path: storagePath,
      alt_text: `Photo for ${propertyId}`,
      position: count ?? 0,
    });

  if (photoError) {
    await supabase.storage.from("property-photos").remove([storagePath]);
    redirect(`/owner/properties/${propertyId}?error=${encodeURIComponent(photoError.message)}`);
  }

  revalidatePath(`/owner/properties/${propertyId}`);
  revalidatePath("/browse");
  redirect(`/owner/properties/${propertyId}?notice=${encodeURIComponent("Photo uploaded successfully.")}`);
}
