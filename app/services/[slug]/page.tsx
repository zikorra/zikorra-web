import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../components/Footer";
import HeroNav from "../../components/HeroNav";
import { getCatalog } from "../../lib/catalog";
import { SITE_URL } from "../../lib/seo";
import RequestForm from "../RequestForm";
import styles from "../services.module.css";

async function find(slug: string) {
  const catalog = await getCatalog();
  return { catalog, service: catalog?.find((s) => s.slug === slug && !s.parentId) };
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await find(slug);
  return service
    ? {
        title: `Book ${service.name} | Zikorra`,
        description: `Request ${service.name} from Zikorra and see the price before you book.`,
        alternates: { canonical: `${SITE_URL}/services/${slug}` },
      }
    : { title: "Book a home service | Zikorra", robots: { index: false } };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const { catalog, service } = await find(slug);
  if (catalog && !service) notFound();
  return (
    <>
      <HeroNav />
      <main id="main-content" className={styles.main}>
        <Link href="/services" className={styles.back}>All services</Link>
        {service && catalog ? (
          <RequestForm root={service} options={catalog.filter((s) => s.parentId === service.id)} />
        ) : (
          <p className={styles.notice} role="status">
            We couldn&apos;t load this service. Please refresh the page in a moment.
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
