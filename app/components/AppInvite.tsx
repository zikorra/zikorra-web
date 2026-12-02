import { APP_LINKS } from "../lib/config";
import styles from "../services/services.module.css";

export default function AppInvite({ title, text }: { title: string; text: string }) {
  const { ios, android } = APP_LINKS;
  return (
    <aside className={styles.invite}>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className={styles.row}>
        {ios && <a className={styles.light} href={ios}>App Store</a>}
        {android && <a className={styles.light} href={android}>Google Play</a>}
        {!ios && !android && (
          <a className={styles.light} href="#waitlist">Tell me when the app is out</a>
        )}
      </div>
    </aside>
  );
}
