"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

async function identityRequest(endpoint: string, body: object) {
  if (!API_KEY) throw new Error("Firebase is not configured. Add the Firebase public environment values.");
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${API_KEY}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message === "EMAIL_NOT_FOUND" || data.error?.message === "INVALID_PASSWORD"
    ? "Email or password is incorrect."
    : data.error?.message === "EMAIL_EXISTS"
      ? "An account already exists for this email."
      : data.error?.message === "WEAK_PASSWORD" 
        ? "Use a stronger password."
        : data.error?.message?.replaceAll("_", " ").toLowerCase() || "Authentication failed.");
  return data;
}

async function setProfile(uid: string, idToken: string, fullName: string, role: "student" | "owner") {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("Firebase project ID is not configured.");
  const now = new Date().toISOString();
  const response = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${uid}`, {
    method: "PATCH",
    headers: { "authorization": `Bearer ${idToken}`, "content-type": "application/json" },
    body: JSON.stringify({ fields: {
      fullName: { stringValue: fullName },
      role: { stringValue: role },
      phone: { stringValue: "" },
      college: { stringValue: "" },
      city: { stringValue: "" },
      createdAt: { timestampValue: now },
      updatedAt: { timestampValue: now },
    } }),
    cache: "no-store",
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error?.message || "Could not create your profile.");
  }
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) redirect("/sign-in?error=" + encodeURIComponent("Enter a valid email and password."));
  try {
    const auth = await identityRequest("accounts:signInWithPassword", { email, password, returnSecureToken: true });
    const cookieStore = await cookies();
    cookieStore.set("studentstay_session", auth.idToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 55 });

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    let role = "student";
    if (projectId) {
      const profileResponse = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${auth.localId}`, {
        headers: { authorization: `Bearer ${auth.idToken}` }, cache: "no-store",
      });
      if (profileResponse.ok) {
        const profile = await profileResponse.json();
        role = profile.fields?.role?.stringValue || "student";
      }
    }
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    redirect(role === "owner" ? "/owner" : role === "admin" ? "/admin" : safeNext);
  } catch (error) {
    redirect("/sign-in?error=" + encodeURIComponent(error instanceof Error ? error.message : "Sign-in failed."));
  }
}

export async function signUp(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "student") === "owner" ? "owner" : "student";
  if (fullName.length < 2 || fullName.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
    redirect("/sign-up?error=" + encodeURIComponent("Enter your name, valid email and a password of at least 8 characters."));
  }
  try {
    const auth = await identityRequest("accounts:signUp", { email, password, displayName: fullName, returnSecureToken: true });
    await setProfile(auth.localId, auth.idToken, fullName, role);
    const cookieStore = await cookies();
    cookieStore.set("studentstay_session", auth.idToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 55 });
    redirect(role === "owner" ? "/owner" : "/dashboard");
  } catch (error) {
    redirect("/sign-up?error=" + encodeURIComponent(error instanceof Error ? error.message : "Registration failed."));
  }
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete("studentstay_session");
  redirect("/");
}
