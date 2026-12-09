import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/sign-in?error=" + encodeURIComponent("This confirmation link is invalid or expired."), request.url));

  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  response.cookies.set("studentstay_auth_code", code, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 300 });
  return response;
}
