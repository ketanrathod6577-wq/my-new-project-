import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { ArrowLeft, Building2 } from "lucide-react";

type SearchParams = { error?: string; role?: string };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const owner = params.role === "owner";
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/> Home</Link>
        <div className="mt-8"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-white"><Building2 size={21}/></span><p className="mt-5 text-sm font-semibold text-blue-700">Join StudentStay</p><h1 className="mt-1 text-3xl font-semibold text-slate-950">Create {owner ? "an owner" : "a student"} account</h1><p className="mt-2 text-sm text-slate-500">Use your email to create a secure account. You may need to confirm your email before signing in.</p></div>
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1"><Link href="/sign-up" aria-current={!owner ? "page" : undefined} className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${!owner ? "bg-white text-blue-800 shadow-sm" : "text-slate-600"}`}>Student</Link><Link href="/sign-up?role=owner" aria-current={owner ? "page" : undefined} className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${owner ? "bg-white text-blue-800 shadow-sm" : "text-slate-600"}`}>Property owner</Link></div>
        <form action={signUp} className="mt-5 space-y-4">
          <input type="hidden" name="role" value={owner ? "owner" : "student"}/>
          <label className="block text-sm font-semibold text-slate-700">Full name<input name="fullName" required minLength={2} maxLength={100} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
          <label className="block text-sm font-semibold text-slate-700">Email address<input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/></label>
          <label className="block text-sm font-semibold text-slate-700">Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-500"/><span className="mt-1 block text-xs font-normal text-slate-500">Use at least 8 characters.</span></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/sign-in" className="font-semibold text-blue-700 hover:text-blue-900">Log in</Link></p>
      </section>
    </main>
  );
}
