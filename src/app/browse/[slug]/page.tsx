import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, Mail, MapPin } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function PropertyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 px-5"><div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center"><h1 className="text-2xl font-semibold">Database connection required</h1><p class="mt-3 text-sm text-slate-600">Configure the Supabase environment variables before viewing property details.</p><Link href="/browse" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={16}/> Back to search</Link></div></main>;
  }

  const { data: property, error } = await supabase
    .from("properties")
    .select("*, property_images(id, storage_path, alt_text, position), property_amenities(amenities(id, name, slug))")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !property) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 px-5"><div className="max-w-lg text-center"><h1 className="text-2xl font-semibold text-slate-950">Stay not found</h1><p className="mt-3 text-sm text-slate-600">This listing may be unavailable or pending verification.</p><Link href="/browse" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><ArrowLeft size={16}/> Browse stays</Link></div></main>;
  }

  const images = property.property_images ?? [];
  const amenities = (property.property_amenities ?? []).map((entry: any) => entry.amenities?.name).filter(Boolean);

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-slate-200"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5"><Link href="/browse" className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"><ArrowLeft size={17}/> All stays</Link><Link href="/" className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-blue-700 text-white"><Building2 size={17}/></span>StudentStay</Link></div></header>
      <article className="mx-auto max-w-6xl px-5 py-8"><div class="mb-5"><p className="text-sm text-slate-500">{property.accommodation_type} · {property.city}</p><h1 className="mt-1 flex items-center gap-2 text-3xl font-semibold text-slate-950">{property.name}{property.status === "approved" && <BadgeCheck className="text-emerald-600" size={24}/>}</h1><p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15}/>{property.address}, {property.locality}, {property.city}</p></div>
        {images.length > 0 ? <div className="grid gap-3 overflow-hidden rounded-2xl md:grid-cols-2">{images.slice(0,4).map((image: any, index: number) => <div key={image.id} className={`relative h-64 bg-slate-100 ${index === 0 ? "md:h-[420px] md:row-span-2" : "h-[204px]"}`}>{property.cover_image_url && index === 0 ? <img src={property.cover_image_url} alt={image.alt_text || property.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-sm text-slate-400">Photo</div>}</div>)}</div> : <div className="grid h-72 place-items-center rounded-2xl bg-slate-100 text-sm text-slate-500">No photographs uploaded</div>}
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_340px]"><div><h2 className="text-xl font-semibold text-slate-950">About this stay</h2><p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{property.description || "No description has been provided yet."}</p><h2 className="mt-8 text-xl font-semibold text-slate-950">Facilities</h2>{amenities.length > 0 ? <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{amenities.map((name: string) => <span key={name} className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700">{name}</span>)}</div> : <p class="mt-3 text-sm text-slate-500">No facilities have been listed.</p>}</div>
          <aside className="h-fit rounded-2xl border border-slate-200 p-5 shadow-sm"><p className="text-sm text-slate-500">Monthly rent</p><p className="mt-1 text-3xl font-bold text-slate-950">₹{property.monthly_rent.toLocaleString("en-IN")}</p>{property.deposit != null && <p class="mt-1 text-sm text-slate-500">Deposit: ₹{property.deposit.toLocaleString("en-IN")}</p>}<p className="mt-5 border-t border-slate-100 pt-5 text-sm text-slate-600">Sign in to save this property or send an enquiry to the owner.</p><Link href="/sign-in" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"><Mail size={16}/> Contact owner</Link></aside>
        </div>
      </article>
    </main>
  );
}
