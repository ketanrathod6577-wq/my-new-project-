import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");

  const { data: pending } = await supabase.from("properties").select("id, name, city, status, created_at").eq("status", "pending").order("created_at", { ascending: true });

  return <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center px-5 font-bold">StudentStay <span className="ml-2 rounded-full bg-red-50 px-2 py-1 text-xs text-red-700">Admin</span></div></header><section className="mx-auto max-w-6xl px-5 py-10"><p className="text-sm font-semibold text-blue-700">Administration</p><h1 className="mt-2 text-3xl font-semibold">Property verification</h1><div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4 font-semibold">Pending listings</div>{pending?.length ? <div className="divide-y divide-slate-100">{pending.map((property) => <div key={property.id} className="flex items-center justify-between px-5 py-4"><div><p className="font-semibold">{property.name}</p><p className="mt-1 text-sm text-slate-500">{property.city}</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Pending</span></div>)}</div> : <p className="py-14 text-center text-sm text-slate-500">No listings are awaiting review.</p>}</div></section></main>;
}
