import { isSameOrigin } from "../../lib/same-origin";

type GoogleResponse = {
  status: string;
  results?: { formatted_address: string; geometry: { location: { lat: number; lng: number } } }[];
};

/** Finds a typed Nigerian address on the map. The key stays on the server. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { address?: unknown } | null;
  const address = typeof body?.address === "string" ? body.address.trim() : "";
  if (address.length < 5 || address.length > 300)
    return Response.json({ error: "invalid" }, { status: 400 });

  const key = process.env.GOOGLE_GEOCODING_API_KEY;
  if (!key) return Response.json({ error: "unconfigured" }, { status: 503 });

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.search = new URLSearchParams({ address, components: "country:NG", key }).toString();
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    const data = (await response.json()) as GoogleResponse;
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS")
      return Response.json({ error: "unavailable" }, { status: 503 });
    return Response.json({
      results: (data.results ?? []).slice(0, 3).map((r) => ({
        label: r.formatted_address,
        latitude: r.geometry.location.lat,
        longitude: r.geometry.location.lng,
      })),
    });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
