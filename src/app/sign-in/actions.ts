import { redirect } from "next/navigation";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  redirect(`/sign-in?error=${encodeURIComponent("Authentication setup is in progress. Supabase must be connected before sign-in.")}`);
}
