import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { ArrowLeft, House } from "lucide-react";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ error?: string; role?: string }> }) {
  const params = await searchParams;
  const owner = params.role === "owner";
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/> Home</Link>
        <div className="mt-8"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-white"><House size={21}/></span><h1 className="mt-5 text-3xl font-semibold text-slate-950">{owner ? "List your property" : "Create your account"}</h1><p className="mt-2 text-sm text-slate-500">{owner ? "Owner access is added after secure account creation." : "Start finding accommodation near campus."}</p></div>
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        <form action={signUp} className="mt-6 space-y-4">
          <input type="hidden" name="role" value={owner ? "owner" : "student"}/>
          <label className="block text-sm font-semibold text-slate-700">Full name<input name="fullName" required minLength={2} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3.5 font-normal outline-none focus:border-blue-600" placeholder="Your full name"/></label>
          <label className="block text-sm font-semibold text-slate-700">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3.5 font-normal outline-none focus:border-blue-600" placeholder="you@example.com"/></label>
          <label className="block text-sm font-semibold text-slate-700">Password<input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3.5 font-normal outline-none focus:border-blue-600" placeholder="At least 8 characters"/></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/sign-in" className="font-semibold text-blue-700 hover:text-blue-900">Log in</Link></p>
      </section>
    </main>
  );
}
