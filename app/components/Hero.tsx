import HeroNav from "./HeroNav";
import HeroContent from "./HeroContent";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <HeroNav />
      <div className={styles.container}>
        <div className={styles.card}>
          <HeroContent />
        </div>
      </div>
    </section>
  );
}
