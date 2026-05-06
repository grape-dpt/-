import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getSessionCookieName } from "@/lib/session";
import { consumeMagicLink } from "@/lib/store";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const result = await consumeMagicLink(token);
  if (!result.ok) {
    return NextResponse.redirect(new URL("/login?error=expired", request.url));
  }

  cookies().set(getSessionCookieName(), result.email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });

  return NextResponse.redirect(new URL("/", request.url));
}
