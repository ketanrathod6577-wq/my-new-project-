import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { ArrowLeft, Building2 } from "lucide-react";

type SearchParams = { error?: string; notice?: string; next?: string };

export default async function SignInPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : "/dashboard";
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/> Home</Link>
        <div className="mt-8"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-white"><Building2 size={21}/></span><p className="mt-5 text-sm font-semibold text-blue-700">Welcome back</p><h1 className="mt-1 text-3xl font-semibold text-slate-950">Sign in to StudentStay</h1><p className="mt-2 text-sm text-slate-500">Students, property owners and administrators use their registered email.</p></div>
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {params.notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.notice}</p>}
        <form action={signIn} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next}/>
          <label className="block text-sm font-semibold text-slate-700">Email address<input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
          <label className="block text-sm font-semibold text-slate-700">Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="current-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800">Log in</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">New to StudentStay? <Link href="/sign-up" className="font-semibold text-blue-700 hover:text-blue-900">Create a student account</Link></p>
        <p className="mt-2 text-center text-sm text-slate-500">Listing a property? <Link href="/sign-up?role=owner" className="font-semibold text-blue-700 hover:text-blue-900">Register as an owner</Link></p>
      </section>
    </main>
  );
}
