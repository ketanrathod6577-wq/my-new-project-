import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type SearchParams = {
  city?: string;
  college?: string;
  type?: string;
  rent?: string;
  gender?: string;
  food?: string;
  amenity?: string;
};

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();

  let properties: any[] = [];
  let queryError: string | null = null;

  if (supabase) {
    let query = supabase
      .from("properties")
      .select("*, property_images(id, storage_path, alt_text, position), property_amenities(amenities(id, name, slug))")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (params.city?.trim()) query = query.ilike("city", `%${params.city.trim()}%`);
    if (params.type) query = query.eq("accommodation_type", params.type);
    if (params.gender) query = query.eq("gender_preference", params.gender);
    if (params.food === "yes") query = query.eq("food_available", true);
    if (params.college?.trim()) {
      query = query.contains("nearby_colleges", [params.college.trim()]);
    }

    if (params.rent) {
      const [minimum, maximum] = params.rent.split("-").map(Number);
      if (minimum) query = query.gte("monthly_rent", minimum);
      if (maximum) query = query.lte("monthly_rent", maximum);
    }

    const response = await query;
    properties = response.data ?? [];
    queryError = response.error?.message ?? null;
  }

  const amenity = params.amenity?.trim();
  if (amenity) {
    properties = properties.filter((property) =>
      (property.property_amenities ?? []).some(
        (entry: any) =>
          entry.amenities?.slug === amenity || entry.amenities?.name === amenity,
      ),
    );
  }

  const activeFilters = Object.entries(params).filter(([, value]) => Boolean(value));

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-950">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-white"><Building2 size={19} /></span>
            <span>Student<span className="text-blue-700">Stay</span></span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Back home</Link>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-6 lg:px-8">
          <form method="get" className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_.9fr_.9fr_.9fr_auto]">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <MapPin size={17} className="text-blue-700" />
              <input name="city" defaultValue={params.city} placeholder="City" className="h-11 min-w-0 flex-1 text-sm outline-none" />
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={17} className="text-blue-700" />
              <input name="college" defaultValue={params.college} placeholder="College or university" className="h-11 min-w-0 flex-1 text-sm outline-none" />
            </label>
            <select name="type" defaultValue={params.type ?? ""} className="h-12 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option value="">Any type</option><option value="pg">PG</option><option value="hostel">Hostel</option><option value="rental">Rental</option>
            </select>
            <select name="rent" defaultValue={params.rent ?? ""} className="h-12 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option value="">Any budget</option><option value="0-7000">Under ₹7,000</option><option value="7000-10000">₹7,000–10,000</option><option value="10000-15000">₹10,000–15,000</option><option value="15000-">Above ₹15,000</option>
            </select>
            <select name="gender" defaultValue={params.gender ?? ""} className="h-12 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option value="">Any gender</option><option value="women">For women</option><option value="men">For men</option><option value="any">Co-ed / any</option>
            </select>
            <button type="submit" className="h-12 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800">Search</button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><SlidersHorizontal size={14} /> Filters</span>
            {([["food", "yes", "Meals available"], ["amenity", "wifi", "Wi-Fi"], ["amenity", "ac", "AC"], ["amenity", "laundry", "Laundry"]] as const).map(([key, value, label]) => {
              const selected = params[key as keyof SearchParams] === value;
              return <Link key={`${key}-${value}`} href={{ pathname: "/browse", query: selected ? Object.fromEntries(Object.entries(params).filter(([paramKey, paramValue]) => !(paramKey === key && paramValue === value))) : { ...params, [key]: value } }} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${selected ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>{label}</Link>;
            })}
            {activeFilters.length > 0 && <Link href="/browse" className="flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"><X size={13} /> Clear all</Link>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-6"><p className="text-sm font-semibold text-blue-700">Approved listings only</p><h1 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">Student accommodation{params.city ? ` in ${params.city}` : " near you"}</h1></div>

        {!supabase && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900"><strong>Supabase is not connected yet.</strong><p className="mt-2">Add the public URL and publishable key to `.env.local`, then run the SQL schema and migration in your Supabase project.</p></div>
        )}
        {queryError && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load listings: {queryError}</div>}

        {supabase && !queryError && properties.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500"><Search size={20} /></span><h2 className="mt-4 text-lg font-semibold text-slate-950">No matching stays found</h2><p className="mt-2 text-sm text-slate-500">Try a nearby city or broaden your filters.</p><Link href="/browse" className="mt-5 inline-block rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">View all stays</Link></div>
        )}

        {properties.length > 0 && (
          <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3"></div>
        )}

        {properties.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => {
              const image = property.property_images?.find((item: any) => item.position === 0) ?? property.property_images?.[0];
              const amenities = (property.property_amenities ?? []).slice(0, 3).map((entry: any) => entry.amenities?.name).filter(Boolean);
              return (
                <article key={property.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-soft">
                  <Link href={`/browse/${property.slug}`} className="relative block aspect-[1.55] bg-slate-100">
                    {property.cover_image_url || image?.storage_path ? <img src={property.cover_image_url ?? `/api/property-image?path=${encodeURIComponent(image.storage_path)}`} alt={image?.alt_text || property.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-slate-400">No photo</div>}
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700">{property.accommodation_type}</span>
                    {property.status === "approved" && <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"><BadgeCheck size={13} /> Approved</span>}
                  </Link>
                  <div className="p-5"><h2 className="font-semibold text-slate-950"><Link href={`/browse/${property.slug}`} className="hover:text-blue-700">{property.name}</Link></h2><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={14} />{property.locality}, {property.city}</p>{amenities.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{amenities.map((amenityName: string) => <span key={amenityName} className="rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-600">{amenityName}</span>)}</div>}<div className="mt-4 border-t border-slate-100 pt-4"><p className="text-xl font-bold text-slate-950">₹{property.monthly_rent.toLocaleString("en-IN")}<span className="text-sm font-normal text-slate-500"> / month</span></p></div></div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
