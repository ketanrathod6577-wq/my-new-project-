import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { ArrowLeft, House } from "lucide-react";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string; next?: string }> }) {
  const params = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/> Home</Link>
        <div className="mt-8"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-white"><House size={21}/></span><h1 class="mt-5 text-3xl font-semibold text-slate-950">Welcome back</h1><p className="mt-2 text-sm text-slate-500">Log in to StudentStay.</p></div>
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {params.notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.notice}</p>}
        <form action={signIn} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={params.next ?? "/dashboard"}/>
          <label className="block text-sm font-semibold text-slate-700">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3.5 font-normal outline-none focus:border-blue-600" placeholder="you@example.com"/></label>
          <label className="block text-sm font-semibold text-slate-700">Password<input name="password" type="password" required minLength={6} autoComplete="current-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3.5 font-normal outline-none focus:border-blue-600" placeholder="Your password"/></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800">Log in</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">New to StudentStay? <Link href="/sign-up" className="font-semibold text-blue-700 hover:text-blue-900">Create an account</Link></p>
      </section>
    </main>
  );
}
