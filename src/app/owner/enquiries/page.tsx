import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";
import { ArrowLeft, LogOut, Mail } from "lucide-react";

export default async function OwnerEnquiriesPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/owner/enquiries");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "owner") {
    redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
  }

  const { data: owned } = await supabase
    .from("properties")
    .select("id")
    .eq("owner_id", user.id);

  const propertyIds = (owned ?? []).map((property) => property.id);
  let enquiries: any[] = [];

  if (propertyIds.length) {
    const response = await supabase
      .from("enquiries")
      .select("id, message, status, created_at, property_id, properties(name, locality, city)")
      .in("property_id", propertyIds)
      .order("created_at", { ascending: false });
    enquiries = response.data ?? [];
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link href="/owner" className="flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16}/> Owner dashboard</Link>
          <form action={signOut}><button className="flex items-center gap-2 text-sm font-semibold text-slate-600"><LogOut size={16}/> Log out</button></form>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-sm font-semibold text-blue-700">Student interest</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Enquiries</h1>
        {enquiries.length ? (
          <div className="mt-8 grid gap-4">
            {enquiries.map((enquiry) => (
              <article key={enquiry.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div><h2 className="font-semibold text-slate-950">{enquiry.properties?.name}</h2><p className="mt-1 text-sm text-slate-500">{enquiry.properties?.locality}, {enquiry.properties?.city}</p></div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold capitalize text-blue-700">{enquiry.status}</span>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-700">{enquiry.message}</p>
                <p className="mt-4 text-xs text-slate-400">Received {new Date(enquiry.created_at).toLocaleString("en-IN")}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <Mail className="mx-auto text-slate-300" size={28}/>
            <h2 className="mt-4 font-semibold text-slate-950">No enquiries yet</h2>
            <p className="mt-2 text-sm text-slate-500">Student messages will appear here.</p>
          </div>
        )}
      </section>
    </main>
  );
}
