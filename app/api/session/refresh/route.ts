import { cookies } from "next/headers";
import { API_URL } from "../../../lib/config";
import { isSameOrigin } from "../../../lib/same-origin";
import { SESSION_COOKIE, sessionCookieOptions } from "../../../lib/session-cookie";

/** Swaps the session cookie for a fresh access token. 401 means signed out. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const store = await cookies();
  const refreshToken = store.get(SESSION_COOKIE)?.value;
  if (!refreshToken) return new Response(null, { status: 401 });
  try {
    const response = await fetch(`${API_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 401 || response.status === 403) {
      store.delete({ name: SESSION_COOKIE, path: "/", secure: sessionCookieOptions.secure });
      return new Response(null, { status: 401 });
    }
    if (!response.ok) return new Response(null, { status: 503 });
    const { data } = (await response.json()) as {
      data: { accessToken: string; refreshToken: string };
    };
    store.set(SESSION_COOKIE, data.refreshToken, sessionCookieOptions);
    return Response.json(
      { accessToken: data.accessToken },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
