import Link from "next/link";
import { redirect } from "next/navigation";
import { updateProfile } from "@/app/actions/profile";
import { signOut } from "@/app/actions/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Building2, UserRound } from "lucide-react";

type SearchParams = { error?: string; notice?: string };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/profile");

  const { data: profile, error } = await supabase.from("profiles")
    .select("full_name, role, phone, college, city")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !profile) redirect("/sign-in?error=" + encodeURIComponent("Your profile could not be loaded."));

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 font-bold text-slate-950"><span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-white"><Building2 size={18}/></span>StudentStay</Link>
          <form action={signOut}><button className="text-sm font-semibold text-slate-600 hover:text-blue-700">Log out</button></form>
        </div>
      </header>
      <section className="mx-auto max-w-3xl px-5 py-10">
        <Link href={profile.role === "owner" ? "/owner" : profile.role === "admin" ? "/admin" : "/dashboard"} className="text-sm font-semibold text-blue-700">← Back to dashboard</Link>
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-9">
          <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><UserRound size={21}/></span>
          <p className="mt-5 text-sm font-semibold text-blue-700">Account settings</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Your profile</h1>
          <p className="mt-2 text-sm text-slate-500">Manage your contact and campus details. Account role is managed securely and cannot be changed here.</p>
          {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
          {params.notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.notice}</p>}
          <form action={updateProfile} className="mt-7 grid gap-5">
            <label className="text-sm font-semibold text-slate-700">Full name<input name="fullName" required minLength={2} maxLength={100} autoComplete="name" defaultValue={profile.full_name} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
            <label className="text-sm font-semibold text-slate-700">Email address<input type="email" value={user.email ?? ""} readOnly className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-500"/><span className="mt-1 block text-xs font-normal text-slate-500">Email is managed by Supabase Authentication.</span></label>
            <label className="text-sm font-semibold text-slate-700">Phone<input name="phone" type="tel" maxLength={30} autoComplete="tel" defaultValue={profile.phone ?? ""} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
            <label className="text-sm font-semibold text-slate-700">College or university<input name="college" maxLength={160} defaultValue={profile.college ?? ""} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
            <label className="text-sm font-semibold text-slate-700">City<input name="city" maxLength={100} autoComplete="address-level2" defaultValue={profile.city ?? ""} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-800">{profile.role} account</span><button type="submit" className="h-12 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white hover:bg-blue-800">Save profile</button></div>
          </form>
        </div>
      </section>
    </main>
  );
}
