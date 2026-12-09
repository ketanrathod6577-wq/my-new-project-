import Link from "next/link";
import { toggleSavedProperty, submitEnquiry } from "@/app/actions/student";

export default function StudentPropertyActions({ propertyId, isAuthenticated, isSaved, returnTo }: { propertyId: string; isAuthenticated: boolean; isSaved: boolean; returnTo: string }) {
  if (!isAuthenticated) {
    return (
      <div className="space-y-3">
        <Link href={`/sign-in?next=${encodeURIComponent(returnTo)}`} className="flex h-11 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Save property</Link>
        <Link href={`/sign-in?next=${encodeURIComponent(returnTo)}`} className="flex h-11 items-center justify-center rounded-xl bg-blue-700 text-sm font-semibold text-white">Sign in to enquire</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form action={toggleSavedProperty.bind(null, propertyId, returnTo)}>
        <button type="submit" className={`h-11 w-full rounded-xl border text-sm font-semibold ${isSaved ? "border-rose-200 bg-rose-50 text-rose-700" : "border-slate-200 text-slate-700"}`}>{isSaved ? "Remove from saved" : "Save property"}</button>
      </form>
      <form action={submitEnquiry} className="space-y-3">
        <input type="hidden" name="propertyId" value={propertyId}/>
        <input type="hidden" name="returnTo" value={returnTo}/>
        <label className="block text-sm font-semibold text-slate-700">Message the owner<textarea name="message" required minLength={10} maxLength={3000} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-blue-600" placeholder="Hello, is this room available?..."/></label>
        <button type="submit" className="h-11 w-full rounded-xl bg-blue-700 text-sm font-semibold text-white">Send enquiry</button>
      </form>
    </div>
  );
}
