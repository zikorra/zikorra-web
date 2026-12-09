import ServiceWheel from "./ServiceWheel";
import { listedServices } from "./listedServices";
import styles from "./ServiceCategories.module.css";

const FALLBACK = [
  { label: "Painting", slug: "painting" },
  { label: "Electrical Services", slug: "electrical-services" },
  { label: "Plumbing", slug: "plumbing" },
  { label: "Home Cleaning", slug: "home-cleaning" },
  { label: "Carpentry", slug: "carpentry" },
];

export default async function ServiceCategories() {
  const services = await listedServices(FALLBACK);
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
        <ServiceWheel services={services} />
      </div>
    </section>
  );
}
