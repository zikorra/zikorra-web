"use client";

import { API_URL } from "./config";

// Calls go from the browser straight to the API: photos can exceed the web
// host's upload limit, and the API's sign-in limits count each visitor's own IP.
// The access token lives in memory only.
let accessToken: string | null = null;

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

async function send<T>(path: string, init: RequestInit, timeoutMs = 30_000): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    throw new ApiError(0, "We couldn't reach Zikorra. Check your connection and try again.");
  }
  const body = await response.json().catch(() => null);
  if (response.ok) return body as T;
  const field = Object.values((body?.errors ?? {}) as Record<string, string[]>)[0]?.[0];
  throw new ApiError(
    response.status,
    field ?? (typeof body?.message === "string" ? body.message : "Something went wrong. Please try again."),
    body?.data?.code ?? body?.code,
  );
}

const post = <T>(path: string, body: unknown) =>
  send<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

let refreshing: Promise<boolean> | null = null;

/** True when signed in. Throws when the answer is unknown (e.g. offline). */
export function restoreSession(): Promise<boolean> {
  refreshing ??= refresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function refresh() {
  const run = async () => {
    let response: Response;
    try {
      response = await fetch("/api/session/refresh", { method: "POST" });
    } catch {
      throw new ApiError(0, "We couldn't reach Zikorra. Check your connection and try again.");
    }
    if (response.status === 401) {
      accessToken = null;
      return false;
    }
    if (!response.ok) throw new ApiError(response.status, "We couldn't check your sign-in. Please try again.");
    accessToken = ((await response.json()) as { accessToken: string }).accessToken;
    return true;
  };
  // Refresh tokens work once, so two tabs must not refresh at the same time.
  return navigator.locks ? navigator.locks.request("zk-session", run) : run();
}

type Tokens = { data: { accessToken: string; refreshToken: string } };

async function keep({ data }: Tokens) {
  accessToken = data.accessToken;
  // If the cookie can't be saved, this visit still works from memory.
  await fetch("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: data.refreshToken }),
  }).catch(() => undefined);
}

export const login = async (phone: string, password: string) =>
  keep(await post<Tokens>("/auth/login", { phone, password }));

export const verifyOtp = async (phone: string, code: string) =>
  keep(await post<Tokens>("/auth/verify-otp", { phone, code }));

export const resendOtp = (phone: string) => post<unknown>("/auth/resend-otp", { phone });

export const signUp = async (input: { name: string; phone: string; password: string }) =>
  (
    await post<{ data: { phone: string; otpRequired: boolean; verificationDelivery?: string } }>(
      "/auth/signup",
      { ...input, country: "NG" },
    )
  ).data;

export async function authed<T>(path: string, init: RequestInit = {}, timeoutMs?: number): Promise<T> {
  const attempt = () =>
    send<T>(
      path,
      { ...init, headers: { ...init.headers, Authorization: `Bearer ${accessToken}` } },
      timeoutMs,
    );
  if (!accessToken && !(await restoreSession())) throw new ApiError(401, "Please sign in to continue.");
  try {
    return await attempt();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    if (!(await restoreSession())) throw new ApiError(401, "Please sign in to continue.");
    return attempt();
  }
}

export async function requestService(form: FormData) {
  const response = await authed<{ data: { id: string } }>("/job/book", { method: "POST", body: form }, 120_000);
  return response.data.id;
}
