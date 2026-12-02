import { existsSync } from "node:fs";
import path from "node:path";
import { API_URL } from "./config";

export type Service = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  parentId: string | null;
  inspectionPolicy?: "ALWAYS" | "WHEN_NEEDED" | "NEVER";
  inspectionFee?: number | null;
};

/** Every bookable service, or null when the API can't be reached. */
export async function getCatalog(): Promise<Service[] | null> {
  try {
    const all = new Map<string, Service>();
    for (let page = 1, pages = 1; page <= pages; page++) {
      const response = await fetch(
        `${API_URL}/artisan/category?page=${page}&limit=100&includeSubcategories=true`,
        { next: { revalidate: 60 }, signal: AbortSignal.timeout(10_000) },
      );
      if (!response.ok) return null;
      const body = (await response.json()) as {
        data: Service[];
        meta: { totalPages: number };
      };
      for (const service of body.data) all.set(service.id, service);
      pages = body.meta.totalPages;
    }
    // A service under a missing or switched-off parent can't be booked.
    return [...all.values()].filter((service) => {
      if (!service.isActive) return false;
      return !service.parentId || all.get(service.parentId)?.isActive === true;
    });
  } catch {
    return null;
  }
}

const ICONS = path.join(process.cwd(), "public/icons/services");

export function serviceIcon(slug: string): string | null {
  return /^[a-z0-9-]+$/.test(slug) && existsSync(path.join(ICONS, `${slug}.svg`))
    ? `/icons/services/${slug}.svg`
    : null;
}
