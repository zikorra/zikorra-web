import "server-only";

const production = process.env.NODE_ENV === "production";

export const SESSION_COOKIE = `${production ? "__Host-" : ""}zk_session`;

// Scripts can't read this cookie. The API decides when the session truly ends.
export const sessionCookieOptions = {
  httpOnly: true,
  secure: production,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};
