import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wrench } from "lucide-react";
import Footer from "../components/Footer";
import HeroNav from "../components/HeroNav";
import { getCatalog, serviceIcon } from "../lib/catalog";
import { SITE_URL } from "../lib/seo";
import styles from "./services.module.css";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book a home service | Zikorra",
  description: "Choose a service, tell us what you need and get a price before anything is booked.",
  alternates: { canonical: `${SITE_URL}/services` },
};

export default async function ServicesPage() {
  const catalog = await getCatalog();
  const services = catalog?.filter((service) => !service.parentId) ?? [];
  return (
    <>
      <HeroNav />
      <main id="main-content" className={styles.main}>
        <h1 className={styles.title}>What do you need help with?</h1>
        <p className={styles.lead}>
          Pick a service and tell us about the job. You see the price before anything is booked.
        </p>
        {services.length > 0 ? (
          <ul className={styles.grid}>
            {services.map((service) => {
              const icon = serviceIcon(service.slug);
              return (
                <li key={service.id}>
                  <Link href={`/services/${service.slug}`} className={styles.card}>
                    {icon ? (
                      <Image src={icon} alt="" width={44} height={44} unoptimized />
                    ) : (
                      <Wrench size={36} aria-hidden="true" />
                    )}
                    {service.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.notice} role="status">
            {catalog
              ? "No services are open for booking yet. Please check back soon."
              : "We couldn't load our services. Please refresh the page in a moment."}
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
