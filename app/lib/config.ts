// Development never falls back to the live API, so test requests can't reach
// the operations team by accident.
export const API_URL = (
  process.env.NEXT_PUBLIC_ZIKORRA_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://app.zikorra.com/api/v1"
    : "http://localhost:4000/api/v1")
).replace(/\/$/, "");

// Store links open the waitlist until the apps are published.
export const APP_LINKS = {
  ios: process.env.NEXT_PUBLIC_APP_STORE_URL || null,
  android: process.env.NEXT_PUBLIC_PLAY_STORE_URL || null,
};
