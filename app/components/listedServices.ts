import { getCatalog } from "../lib/catalog";
import type { ListedService } from "./serviceLook";

/**
 * The API's bookable services, each linking to its booking page. When the API
 * can't be reached or has none open yet, `fallback` is listed instead; those
 * may not be bookable, so they lead to the full service list.
 */
export async function listedServices(
  fallback: { label: string; slug: string }[],
): Promise<ListedService[]> {
  const live = ((await getCatalog()) ?? []).filter((service) => !service.parentId);
  return live.length > 0
    ? live.map(({ name, slug }) => ({ label: name, slug, href: `/services/${slug}` }))
    : fallback.map((service) => ({ ...service, href: "/services" }));
}
