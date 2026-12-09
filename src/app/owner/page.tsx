import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";
import { ArrowLeft, Building2, Plus } from "lucide-react";

export default async function OwnerDashboard({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/owner");
  const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") redirect(profile?.role === "admin" ? "/admin" : "/dashboard");

  const { data: properties } = await supabase.from("properties").select("id, name, status, city, monthly_rent, created_at").eq("owner_id", user.id).order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5"><Link href="/" className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-blue-700 text-white"><Building2 size={17}/></span>StudentStay</Link><div className="flex items-center gap-4"><Link href="/owner/enquiries" className="text-sm font-semibold text-slate-600">Enquiries</Link><form action={signOut}><button className="text-sm font-semibold text-slate-600">Log out</button></form></div></div></header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-blue-700">Property owner</p><h1 className="mt-2 text-3xl font-semibold text-slate-950">Welcome, {profile.full_name || "owner"}</h1></div><Link href="/owner/properties/new" className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white"><Plus size={17}/> Add property</Link></div>
        {params.notice && <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.notice}</p>}{params.error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4 text-sm font-semibold">My listings</div>{properties?.length ? <div className="divide-y divide-slate-100">{properties.map((property) => <div key={property.id} className="flex items-center justify-between gap-4 px-5 py-4"><div><Link href={`/owner/properties/${property.id}`} className="font-semibold text-slate-900 hover:text-blue-700">{property.name}</Link><p className="mt-1 text-sm text-slate-500">{property.city} · ₹{property.monthly_rent.toLocaleString("en-IN")}/month</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${property.status === "approved" ? "bg-emerald-50 text-emerald-700" : property.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{property.status}</span></div>)}</div> : <div className="py-14 text-center"><Building2 className="mx-auto text-slate-300"/><h2 className="mt-3 font-semibold">No listings yet</h2><Link href="/owner/properties/new" className="mt-3 inline-block text-sm font-semibold text-blue-700">Submit your first property</Link></div>}</div>
      </section>
    </main>
  );
}
