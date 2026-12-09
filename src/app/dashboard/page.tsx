import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";
import { Heart, LogOut, Search, UserRound } from "lucide-react";

export default async function StudentDashboard() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/dashboard");

  const { data: profile } = await supabase.from("profiles").select("full_name, role, city, college").eq("id", user.id).maybeSingle();
  if (profile?.role !== "student") redirect(profile?.role === "owner" ? "/owner" : profile?.role === "admin" ? "/admin" : "/sign-in");

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5"><Link href="/" className="font-bold text-slate-950">Student<span className="text-blue-700">Stay</span></Link><form action={signOut}><button className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"><LogOut size={16}/> Log out</button></form></div></header>
      <section className="mx-auto max-w-6xl px-5 py-10"><p className="text-sm font-semibold text-blue-700">Student dashboard</p><h1 className="mt-2 text-3xl font-semibold text-slate-950">Welcome, {profile.full_name || "student"}</h1><p className="mt-2 text-slate-500">Manage your accommodation search from here.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3"><Link href="/browse" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-200"><Search className="text-blue-700"/><h2 className="mt-4 font-semibold">Find accommodation</h2><p class="mt-1 text-sm text-slate-500">Search approved stays near your campus.</p></Link><Link href="/saved" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-200"><Heart className="text-blue-700"/><h2 className="mt-4 font-semibold">Saved properties</h2><p className="mt-1 text-sm text-slate-500">Review the properties you saved.</p></Link><Link href="/profile" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-200"><UserRound className="text-blue-700"/><h2 className="mt-4 font-semibold">My profile</h2><p className="mt-1 text-sm text-slate-500">Update your student details.</p></Link></div>
      </section>
    </main>
  );
}
