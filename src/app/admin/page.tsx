import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { reviewProperty } from "@/app/actions/admin";
import { signOut } from "@/app/actions/auth";
import { Building2, Check, X } from "lucide-react";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect(profile?.role === "owner" ? "/owner" : "/dashboard");

  const { data: pending } = await supabase
    .from("properties")
    .select("id, name, city, locality, monthly_rent, accommodation_type, created_at, owner_id")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-slate-950 text-white"><Building2 size={17}/></span>StudentStay Admin</Link>
          <form action={signOut}><button className="text-sm font-semibold text-slate-600">Log out</button></form>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-sm font-semibold text-blue-700">Administration</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Verification queue</h1>
        <p className="mt-2 text-slate-500">Review pending listings before they appear publicly.</p>
        {params.notice && <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.notice}</p>}
        {params.error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {pending?.length ? (
          <div className="mt-8 grid gap-4">
            {pending.map((property) => (
              <article key={property.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div>
                    <div className="flex items-center gap-2"><h2 className="font-semibold text-slate-950">{property.name}</h2><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold capitalize text-amber-700">pending</span></div>
                    <p className="mt-1 text-sm text-slate-500">{property.locality}, {property.city} · {property.accommodation_type}</p>
                    <p className="mt-2 font-bold text-slate-950">₹{property.monthly_rent.toLocaleString("en-IN")} / month</p>
                    <p className="mt-2 text-xs text-slate-400">Submitted {new Date(property.created_at).toLocaleString("en-IN")}</p>
                  </div>
                  <div className="flex gap-2">
                    <form action={reviewProperty.bind(null, property.id, "approved")}><button type="submit" className="flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white"><Check size={16}/> Approve</button></form>
                    <form action={reviewProperty.bind(null, property.id, "rejected")}><button type="submit" className="flex h-10 items-center gap-2 rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-700"><X size={16}/> Reject</button></form>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center"><Check className="mx-auto text-emerald-600" size={28}/><h2 className="mt-4 font-semibold text-slate-950">No listings awaiting review</h2><p className="mt-2 text-sm text-slate-500">New submissions will appear here.</p></div>
        )}
      </section>
    </main>
  );
}
