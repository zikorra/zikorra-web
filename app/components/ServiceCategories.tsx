import ServiceWheel from "./ServiceWheel";
import styles from "./ServiceCategories.module.css";

export default function ServiceCategories() {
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
        <ServiceWheel />
      </div>
    </section>
  );
}
