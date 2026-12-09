import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateProperty } from "@/app/actions/properties";

export default async function EditPropertyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/owner/properties/${id}`);

  const { data: property } = await supabase.from("properties").select("id, name, description, monthly_rent, city, status").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!property) redirect("/owner?error=" + encodeURIComponent("Listing not found or access denied."));

  return (
    <main className="min-h-screen bg-slate-50"><header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-4xl items-center px-5"><Link href="/owner" className="text-sm font-semibold text-slate-600">← Owner dashboard</Link></div></header><section className="mx-auto max-w-4xl px-5 py-10"><p className="text-sm font-semibold text-blue-700">Edit listing</p><h1 className="mt-2 text-3xl font-semibold">{property.name}</h1>{query.error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{query.error}</p>}<form action={updateProperty.bind(null, id)} className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6"><label className="text-sm font-semibold">Property name<input name="name" required defaultValue={property.name} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label><label className="text-sm font-semibold">Monthly rent (₹)<input name="monthlyRent" type="number" required min="1" defaultValue={property.monthly_rent} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3"/></label><label className="text-sm font-semibold">Description<textarea name="description" rows={6} maxLength={5000} defaultValue={property.description ?? ""} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"/></label><p className="text-xs text-slate-500">Saving changes returns this listing to pending review. Current status: <strong className="capitalize">{property.status}</strong></p><button type="submit" className="h-12 rounded-xl bg-blue-700 text-sm font-semibold text-white">Save and resubmit</button></form></section></main>
  );
}
