import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createProperty } from "@/app/actions/properties";
import { ArrowLeft } from "lucide-react";

export default async function NewPropertyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/owner/properties/new");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") redirect("/dashboard");

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-5xl items-center px-5"><Link href="/owner" className="flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16}/> Owner dashboard</Link></div></header>
      <section className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-sm font-semibold text-blue-700">New listing</p><h1 className="mt-2 text-3xl font-semibold text-slate-950">Add a property</h1><p className="mt-2 text-slate-500">Submit complete and accurate information. The listing remains pending until reviewed.</p>
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        <form action={createProperty} className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2 md:p-7">
          <label className="text-sm font-semibold md:col-span-2">Property name<input name="name" required maxLength={120} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="The Nest, Koramangala"/></label>
          <label className="text-sm font-semibold">Accommodation type<select name="accommodationType" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal"><option value="pg">PG</option><option value="hostel">Hostel</option><option value="rental">Rental room</option></select></label>
          <label className="text-sm font-semibold">Gender preference<select name="genderPreference" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal"><option value="any">Co-ed / any</option><option value="women">Women</option><option value="men">Men</option></select></label>
          <label className="text-sm font-semibold">Monthly rent (₹)<input name="monthlyRent" type="number" required min="1" step="1" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal"/></label>
          <label className="text-sm font-semibold">Security deposit (₹)<input name="deposit" type="number" min="0" step="1" defaultValue="0" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal"/></label>
          <label className="text-sm font-semibold">Locality<input name="locality" required minLength={2} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="Koramangala"/></label>
          <label className="text-sm font-semibold">City<input name="city" required minLength={2} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="Bengaluru"/></label>
          <label className="text-sm font-semibold">State<input name="state" required minLength={2} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="Karnataka"/></label>
          <label className="text-sm font-semibold">Postal code<input name="postalCode" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 font-normal" placeholder="560034"/></label>
          <label className="text-sm font-semibold md:col-span-2">Full address<textarea name="address" required minLength={5} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="House or building, street and landmark"/></label>
          <label className="text-sm font-semibold md:col-span-2">Nearby colleges or universities<textarea name="nearbyColleges" rows={2} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Christ University, IIM Bangalore"/><span className="mt-1 block text-xs font-normal text-slate-400">Separate multiple names with commas.</span></label>
          <label className="text-sm font-semibold md:col-span-2">Description<textarea name="description" maxLength={5000} rows={5} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" placeholder="Describe the rooms, access, house rules and surroundings."/></label>
          <label className="flex items-center gap-3 text-sm font-semibold md:col-span-2"><input name="foodAvailable" type="checkbox" value="yes" className="size-4 accent-blue-700"/>Food is available</label>
          <button type="submit" className="h-12 rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 md:col-span-2">Submit for verification</button>
        </form>
      </section>
    </main>
  );
}
