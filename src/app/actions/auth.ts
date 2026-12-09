import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/sign-in?error=" + encodeURIComponent("Supabase is not configured. Add your environment variables first."));
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || password.length < 6) {
    redirect("/sign-in?error=" + encodeURIComponent("Enter a valid email and password."));
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect("/sign-in?error=" + encodeURIComponent(error.message));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  const destination = profile?.role === "owner"
    ? "/owner"
    : profile?.role === "admin"
      ? "/admin"
      : next.startsWith("/") && !next.startsWith("//")
        ? next
        : "/dashboard";

  redirect(destination);
}

export async function signUp(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/sign-up?error=" + encodeURIComponent("Supabase is not configured. Add your environment variables first."));
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "student") === "owner" ? "owner" : "student";

  if (fullName.length < 2 || !email || password.length < 8) {
    redirect("/sign-up?error=" + encodeURIComponent("Enter your name, a valid email and a password of at least 8 characters."));
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    redirect("/sign-up?error=" + encodeURIComponent(error.message));
  }

  if (!data.session) {
    redirect("/sign-in?notice=" + encodeURIComponent("Check your email to confirm your account, then log in."));
  }

  if (role === "owner") {
    const { error: roleError } = await supabase
      .from("profiles")
      .update({ role: "owner" as never })
      .eq("id", data.user!.id);

    if (roleError) {
      redirect("/sign-up?error=" + encodeURIComponent("Account created, but owner access could not be assigned. Please contact support."));
    }
    redirect("/owner");
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/");
}
