import Link from "next/link";
import styles from "./privacy.module.css";

export default function PrivacyPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Link href="/age-gate" className={styles.back}>← Back</Link>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.updated}>Last updated: April 2025</p>

        <section className={styles.section}>
          <h2>1. Information We Collect</h2>
          <p>
            During age verification, we check your entered date of birth to confirm eligibility.
            We do <strong>not</strong> store your full date of birth on our servers for the age
            gate—only a &quot;passed&quot; flag and timestamp are saved locally on your device.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. How We Use Information</h2>
          <p>
            The age-gate flag is used solely to avoid showing the verification screen on repeat
            visits. No personal data collected during this step is sold or shared with third parties.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. Location Data</h2>
          <p>
            Location is used only to show you nearby users. We store approximate location (not
            precise GPS coordinates) and you can disable location access at any time in your
            browser or device settings.
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. Data Retention</h2>
          <p>
            Age-gate preference data is stored locally in your browser and can be cleared by
            deleting your browser data. If you delete the app, this data is removed.
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. Contact</h2>
          <p>
            For privacy-related questions, please contact us through the app&apos;s support
            channel.
          </p>
        </section>
      </div>
    </div>
  );
}
