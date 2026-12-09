import { uploadPropertyPhoto } from "@/app/actions/property-photos";

export default function PropertyPhotoUpload({ propertyId }: { propertyId: string }) {
  return (
    <form action={uploadPropertyPhoto.bind(null, propertyId)} className="mt-5 rounded-xl border border-dashed border-slate-300 p-4">
      <label className="block text-sm font-semibold text-slate-700">Add property photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-2 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700"/></label>
      <p className="mt-2 text-xs text-slate-400">JPG, PNG or WebP · maximum 5 MB</p>
      <button type="submit" className="mt-3 h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white">Upload photo</button>
    </form>
  );
}
