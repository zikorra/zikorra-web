import Link from "next/link";
import { ArrowRight, SearchCheck } from "lucide-react";
import { listedServices } from "./listedServices";
import { serviceLook } from "./serviceLook";
import styles from "./FindHelp.module.css";

const FALLBACK = [
  { label: "Electrician", slug: "electrical-services" },
  { label: "Plumber", slug: "plumbing" },
  { label: "Carpenter", slug: "carpentry" },
  { label: "Cleaner", slug: "cleaning" },
  { label: "Painter", slug: "painting" },
  { label: "Welder", slug: "welding" },
  { label: "Laundry & Ironing", slug: "laundry-ironing" },
  { label: "CCTV Installer", slug: "cctv-installation" },
];

export default async function FindHelp() {
  const services = await listedServices(FALLBACK);
  return (
    <section className={styles.section} aria-labelledby="find-help-heading">
      <div className={styles.container}>
        <div className={styles.badge}>
          <span>
            <SearchCheck size={17} aria-hidden="true" />
          </span>
          FIND THE HELP YOU NEED
        </div>
        <h2 id="find-help-heading" className={styles.heading}>
          The right help for your home
          <br className={styles.desktopBreak} /> is a few taps away.
        </h2>
        <p className={styles.description}>
          From repairs and cleaning to everyday maintenance, connect with
          verified professionals, agree on a price and manage every step with
          Zikorra.
        </p>
        <ul className={styles.services} aria-label="Available home services">
          {services.map(({ label, slug, href }, i) => {
            const { icon: Icon } = serviceLook(slug, i);
            return (
              <li key={slug}>
                <Link href={href} className={styles.service}>
                  <Icon size={20} strokeWidth={2.5} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/services" className={styles.download}>
          <span>Book a Service</span>
          <span className={styles.arrow}>
            <ArrowRight size={18} strokeWidth={3} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  );
}
