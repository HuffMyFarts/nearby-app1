import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.center}>
        <h1 className={styles.title}>Welcome to Nearby</h1>
        <p className={styles.description}>
          Discover people nearby.
        </p>
        <nav className={styles.nav}>
          <Link href="/nearby" className={styles.navLink}>Nearby</Link>
          <Link href="/messages" className={styles.navLink}>Messages</Link>
          <Link href="/account" className={styles.navLink}>Account</Link>
          <Link href="/login" className={styles.navLink}>Sign in</Link>
        </nav>
      </div>
    </main>
  );
}
