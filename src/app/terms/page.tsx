import Link from "next/link";
import styles from "./terms.module.css";

export default function TermsPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Link href="/age-gate" className={styles.back}>← Back</Link>
        <h1 className={styles.title}>Terms of Service</h1>
        <p className={styles.updated}>Last updated: April 2025</p>

        <section className={styles.section}>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using Nearby App, you agree to be bound by these Terms of Service. If
            you do not agree to these terms, please do not use the app.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. Eligibility</h2>
          <p>
            You must be at least 18 years of age to create an account and use this app. By
            proceeding past the age verification screen, you confirm that you meet this
            requirement.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. User Conduct</h2>
          <p>
            You agree to use this app in a respectful and lawful manner. Harassment, abuse,
            or any illegal activity is strictly prohibited and may result in immediate account
            termination.
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. Changes to Terms</h2>
          <p>
            We reserve the right to update these Terms at any time. Continued use of the app
            after changes constitutes acceptance of the new terms.
          </p>
        </section>
      </div>
    </div>
  );
}
