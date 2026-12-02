import { cookies } from "next/headers";
import { API_URL } from "../../lib/config";
import { isSameOrigin } from "../../lib/same-origin";
import { SESSION_COOKIE, sessionCookieOptions } from "../../lib/session-cookie";

/** Keeps the refresh token from a browser sign-in in an httpOnly cookie. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { refreshToken?: unknown } | null;
  const token = body?.refreshToken;
  if (typeof token !== "string" || !token || token.length > 3000)
    return new Response(null, { status: 400 });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  return new Response(null, { status: 204 });
}

/** Signs out. */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const store = await cookies();
  const refreshToken = store.get(SESSION_COOKIE)?.value;
  store.delete({ name: SESSION_COOKIE, path: "/", secure: sessionCookieOptions.secure });
  if (refreshToken)
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      signal: AbortSignal.timeout(8_000),
    }).catch(() => undefined);
  return new Response(null, { status: 204 });
}
