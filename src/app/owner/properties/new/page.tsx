import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ArrowLeft } from "lucide-react";

export default async function OwnerPropertyForm() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/owner/properties/new");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "owner") redirect("/dashboard");

  return (
    <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-4xl items-center px-5"><Link href="/owner" className="flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16}/> Back to dashboard</Link></div></header><section className="mx-auto max-w-4xl px-5 py-10"><h1 className="text-3xl font-semibold text-slate-950">Add a property</h1><p className="mt-2 text-slate-500">New listings remain pending until an administrator approves them.</p><div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><form className="grid gap-5 md:grid-cols-2"><label className="text-sm font-semibold">Property name<input required className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label><label className="text-sm font-semibold">Accommodation type<select className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"><option>PG</option><option>Hostel</option><option>Rental</option></select></label><label className="text-sm font-semibold">City<input required className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label><label className="text-sm font-semibold">Monthly rent (₹)<input required type="number" min="1" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label><label className="md:col-span-2 text-sm font-semibold">Address<textarea required rows={3} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"/></label><button type="button" disabled className="md:col-span-2 h-12 cursor-not-allowed rounded-xl bg-slate-200 text-sm font-semibold text-slate-500">Listing submission is being finalized</button></form></div></section></main>
  );
}
