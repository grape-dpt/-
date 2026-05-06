import { cookies } from "next/headers";

const SESSION_COOKIE = "ai-intel-user";

export function getSessionEmail() {
  return cookies().get(SESSION_COOKIE)?.value ?? null;
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}
