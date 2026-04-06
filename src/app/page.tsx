"use client";

import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.center}>
        <h1 className={styles.title}>Welcome to Nearby</h1>
        <p className={styles.description}>
          You&apos;re all set! The app is ready and you&apos;ve passed the age verification.
        </p>
        <p className={styles.tagline}>
          Discover people nearby.
        </p>
      </div>
    </main>
  );
}
