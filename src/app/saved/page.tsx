import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Heart } from "lucide-react";

export default async function SavedPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/saved");

  const { data: saved } = await supabase
    .from("saved_properties")
    .select("property_id, properties(id, name, locality, city, monthly_rent, slug)")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5"><Link href="/" className="font-bold">Student<span className="text-blue-700">Stay</span></Link><Link href="/dashboard" className="text-sm font-semibold text-slate-600">Dashboard</Link></div></header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-semibold">Saved properties</h1>
        {params.error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {saved?.length ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {saved.map((item: any) => {
              const property = item.properties;
              return property ? (
                <Link key={item.property_id} href={`/browse/${property.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm">
                  <span className="grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600"><Heart size={18}/></span>
                  <h2 className="mt-4 font-semibold text-slate-950 group-hover:text-blue-700">{property.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{property.locality}, {property.city}</p>
                  <p className="mt-4 text-lg font-bold text-slate-950">₹{property.monthly_rent.toLocaleString("en-IN")}<span className="text-sm font-normal text-slate-500"> / month</span></p>
                </Link>
              ) : null;
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-14 text-center"><Heart className="mx-auto text-slate-300"/><p className="mt-3 font-semibold">No saved properties yet</p><Link href="/browse" className="mt-3 inline-block text-sm font-semibold text-blue-700">Explore accommodation</Link></div>
        )}
      </section>
    </main>
  );
}
