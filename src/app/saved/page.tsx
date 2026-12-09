import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function SavedPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/saved");
  const { data: saved } = await supabase.from("saved_properties").select("property_id, properties(id, name, city, monthly_rent, slug)").eq("student_id", user.id);
  return <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center px-5 font-bold">Student<span className="text-blue-700">Stay</span></div></header><section className="mx-auto max-w-6xl px-5 py-10"><h1 className="text-3xl font-semibold">Saved properties</h1>{saved?.length ? <div className="mt-8 grid gap-4">{saved.map((item: any) => <a key={item.property_id} href={`/browse/${item.properties.slug}`} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="font-semibold">{item.properties.name}</p><p className="mt-1 text-sm text-slate-500">{item.properties.city} · ₹{item.properties.monthly_rent.toLocaleString("en-IN")}/month</p></a>)}</div> : <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-14 text-center"><p className="font-semibold">No saved properties yet</p><a href="/browse" class="mt-3 inline-block text-sm font-semibold text-blue-700">Explore accommodation</a></div>}</section></main>;
}
