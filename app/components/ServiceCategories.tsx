import { getCatalog } from "../lib/catalog";
import ServiceWheel, { type WheelService } from "./ServiceWheel";
import styles from "./ServiceCategories.module.css";

/** Shown when the API can't be reached or has no services open yet. These
    may not be bookable, so they lead to the full service list. */
const FALLBACK: WheelService[] = [
  { label: "Painting", slug: "painting", href: "/services" },
  { label: "Electrical Services", slug: "electrical-services", href: "/services" },
  { label: "Plumbing", slug: "plumbing", href: "/services" },
  { label: "Home Cleaning", slug: "home-cleaning", href: "/services" },
  { label: "Carpentry", slug: "carpentry", href: "/services" },
];

export default async function ServiceCategories() {
  const catalog = await getCatalog();
  const live = (catalog ?? [])
    .filter((service) => !service.parentId)
    .map((service) => ({
      label: service.name,
      slug: service.slug,
      href: `/services/${service.slug}`,
    }));
  return (
    <section id="what-we-do" className={styles.section} aria-labelledby="services-heading">
      <div className={styles.container}>
        <div className={styles.copy}>
          <h2 id="services-heading" className={styles.heading}>
            Different jobs. One place to find help.
          </h2>
          <p className={styles.description}>
            From plumbing and electrical repairs to cleaning and many more. Find
            verified professionals for the work your home needs all on Zikorra.
          </p>
        </div>
        <ServiceWheel services={live.length > 0 ? live : FALLBACK} />
      </div>
    </section>
  );
}
