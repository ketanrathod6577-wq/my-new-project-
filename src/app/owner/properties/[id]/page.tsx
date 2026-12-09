import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateProperty } from "@/app/actions/properties";
import PropertyPhotoUpload from "@/components/property-photo-upload";

export default async function EditPropertyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/owner/properties/${id}`);

  const { data: property } = await supabase
    .from("properties")
    .select("id, name, description, monthly_rent, city, status")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!property) redirect("/owner?error=" + encodeURIComponent("Listing not found or access denied."));

  const { data: photos } = await supabase
    .from("property_images")
    .select("id, storage_path, alt_text, position")
    .eq("property_id", id)
    .order("position", { ascending: true });

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-4xl items-center px-5"><Link href="/owner" className="text-sm font-semibold text-slate-600">← Owner dashboard</Link></div></header>
      <section className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-sm font-semibold text-blue-700">Edit listing</p>
        <h1 className="mt-2 text-3xl font-semibold">{property.name}</h1>
        {query.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{query.error}</p>}
        {query.notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{query.notice}</p>}
        <form action={updateProperty.bind(null, id)} className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6">
          <label className="text-sm font-semibold">Property name<input name="name" required defaultValue={property.name} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label>
          <label className="text-sm font-semibold">Monthly rent (₹)<input name="monthlyRent" type="number" required min="1" defaultValue={property.monthly_rent} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label>
          <label className="text-sm font-semibold">Description<textarea name="description" rows={6} maxLength={5000} defaultValue={property.description ?? ""} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"/></label>
          <p className="text-xs text-slate-500">Saving changes returns this listing to pending review. Current status: <strong className="capitalize">{property.status}</strong></p>
          <button type="submit" className="h-12 rounded-xl bg-blue-700 text-sm font-semibold text-white">Save and resubmit</button>
        </form>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-950">Photos</h2>
          {photos?.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo) => (
                <div key={photo.id} className="aspect-[1.4] overflow-hidden rounded-xl bg-slate-100">
                  {/* Storage paths are resolved through the existing property-image API. */}
                  <img src={`/api/property-image?path=${encodeURIComponent(photo.storage_path)}`} alt={photo.alt_text ?? property.name} className="size-full object-cover"/>
                </div>
              ))}
            </div>
          ) : <p className="mt-3 text-sm text-slate-500">No photos uploaded yet.</p>}
          <PropertyPhotoUpload propertyId={id}/>
        </div>
      </section>
    </main>
  );
}
