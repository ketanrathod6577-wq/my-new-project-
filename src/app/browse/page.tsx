import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function BrowsePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-blue-50 text-blue-700"><SearchX size={22} /></span>
        <h1 className="mt-5 text-2xl font-semibold text-slate-950">Accommodation search is coming next</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">The homepage search will bring you here. Next, we’ll connect this page to property data and add useful filters. No listings are being presented as verified until owners and listings can be reviewed.</p>
        <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"><ArrowLeft size={16} /> Back to StudentStay</Link>
      </section>
    </main>
  );
}
