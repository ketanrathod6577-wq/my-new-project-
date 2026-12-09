import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeInternalPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value
    : "/dashboard";
}

export async function signIn(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured. Add your environment variables first."));

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeInternalPath(String(formData.get("next") ?? "/dashboard"));
  if (!EMAIL_PATTERN.test(email) || password.length < 8 || password.length > 128) {
    redirect("/sign-in?error=" + encodeURIComponent("Enter a valid email and password (at least 8 characters)."));
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/sign-in?error=" + encodeURIComponent("Email or password is incorrect, or the email is not confirmed."));

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) redirect("/sign-in?error=" + encodeURIComponent("Your account profile could not be loaded. Please contact support."));

  const destination = profile.role === "admin" ? "/admin" : profile.role === "owner" ? "/owner" : next;
  redirect(destination);
}

export async function signUp(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/sign-up?error=" + encodeURIComponent("Supabase is not configured. Add your environment variables first."));

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const requestedRole = String(formData.get("role") ?? "student");
  const wantsOwner = requestedRole === "owner";
  if (fullName.length < 2 || fullName.length > 100 || !EMAIL_PATTERN.test(email) || password.length < 8 || password.length > 128) {
    redirect("/sign-up?error=" + encodeURIComponent("Enter a name, valid email and password between 8 and 128 characters."));
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, account_role: wantsOwner ? "owner" : "student" },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });
  if (error) redirect("/sign-up?error=" + encodeURIComponent(error.message));
  if (!data.user) redirect("/sign-up?error=" + encodeURIComponent("Could not create your account. Please try again."));
  if (!data.session) {
    redirect("/sign-in?notice=" + encodeURIComponent("Account created. Confirm your email from the message we sent, then sign in to finish setup."));
  }

  if (wantsOwner) {
    const { error: roleError } = await supabase.rpc("request_owner_role");
    if (roleError) redirect("/sign-up?error=" + encodeURIComponent("Account created, but owner access could not be enabled. Please contact support."));
    redirect("/owner");
  }
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
