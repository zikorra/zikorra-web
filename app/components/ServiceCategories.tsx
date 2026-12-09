import { getCatalog } from "../lib/catalog";
import ServiceWheel, { type WheelService } from "./ServiceWheel";
import styles from "./ServiceCategories.module.css";

/** Shown when the API can't be reached or has no services open yet. */
const FALLBACK: WheelService[] = [
  { label: "Painting", slug: "painting" },
  { label: "Electrical Services", slug: "electrical-services" },
  { label: "Plumbing", slug: "plumbing" },
  { label: "Home Cleaning", slug: "home-cleaning" },
  { label: "Carpentry", slug: "carpentry" },
];

export default async function ServiceCategories() {
  const catalog = await getCatalog();
  const live = (catalog ?? [])
    .filter((service) => !service.parentId)
    .map((service) => ({ label: service.name, slug: service.slug }));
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
