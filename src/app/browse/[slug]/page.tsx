import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 px-5"><div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center"><h1 className="text-2xl font-semibold">Supabase not configured</h1><p className="mt-2 text-slate-500">Add the Supabase public environment variables to load listing details.</p></div></main>;
  }

  const { data: property, error } = await supabase
    .from("properties")
    .select("*, property_images(id, storage_path, alt_text, position), property_amenities(amenities(id, name, slug))")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !property) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 px-5"><div className="max-w-lg text-center"><h1 className="text-2xl font-semibold text-slate-950">Stay not found</h1><p className="mt-2 text-slate-500">This listing may be pending review or is no longer available.</p><Link href="/browse" className="mt-5 inline-block rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Browse stays</Link></div></main>;
  }

  const images = [...(property.property_images ?? [])].sort((a: any, b: any) => a.position - b.position);
  const amenities = (property.property_amenities ?? []).map((entry: any) => entry.amenities?.name).filter(Boolean);

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-slate-200"><div className="mx-auto flex h-[72px] max-w-6xl items-center px-5"><Link href="/browse" className="text-sm font-semibold text-slate-600">← Browse stays</Link></div></header>
      <article className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-5"><p className="text-sm text-slate-500">{property.accommodation_type} · {property.city}</p><h1 className="mt-1 text-3xl font-semibold text-slate-950">{property.name}</h1></div>
        {images.length > 0 ? (
          <div className="grid gap-3 overflow-hidden rounded-2xl md:grid-cols-2">
            {images.slice(0, 4).map((image: any, index: number) => (
              <div key={image.id} className={index === 0 ? "h-72 overflow-hidden rounded-xl bg-slate-100 md:h-96" : "h-72 overflow-hidden rounded-xl bg-slate-100"}>
                <img src={`/api/property-image?path=${encodeURIComponent(image.storage_path)}`} alt={image.alt_text || property.name} className="size-full object-cover"/>
              </div>
            ))}
          </div>
        ) : <div className="h-72 rounded-2xl bg-slate-100"/>}
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_340px]">
          <div><h2 className="text-xl font-semibold text-slate-950">About this stay</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{property.description || "No description provided."}</p>{amenities.length > 0 && <><h3 className="mt-8 font-semibold text-slate-950">Amenities</h3><div className="mt-3 flex flex-wrap gap-2">{amenities.map((amenity: string) => <span key={amenity} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700">{amenity}</span>)}</div></>}</div>
          <aside className="h-fit rounded-2xl border border-slate-200 p-5 shadow-sm"><p className="text-sm text-slate-500">Monthly rent</p><p className="mt-1 text-3xl font-bold text-slate-950">₹{property.monthly_rent.toLocaleString("en-IN")}</p><Link href="/sign-in" className="mt-5 block rounded-xl bg-blue-700 px-4 py-3 text-center text-sm font-semibold text-white">Enquire now</Link></aside>
        </div>
      </article>
    </main>
  );
}
