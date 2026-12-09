import { NextRequest, NextResponse } from "next/server";

const protectedPrefixes = ["/dashboard", "/saved", "/profile", "/owner", "/admin"];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const protectedRoute = protectedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  if (!protectedRoute) return NextResponse.next();

  const session = request.cookies.get("studentstay_session")?.value;
  if (!session) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/sign-in";
    signIn.searchParams.set("next", path);
    return NextResponse.redirect(signIn);
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return NextResponse.next();

  try {
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken: session }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Invalid Firebase session");
  } catch {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/sign-in";
    signIn.searchParams.set("next", path);
    const redirect = NextResponse.redirect(signIn);
    redirect.cookies.delete("studentstay_session");
    return redirect;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/saved/:path*", "/profile/:path*", "/owner/:path*", "/admin/:path*"],
};
