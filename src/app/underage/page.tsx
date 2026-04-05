import styles from "./underage.module.css";

export default function UnderagePage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Access Restricted</h1>
        <p className={styles.message}>
          You must be 18 or older to use this app. Unfortunately, you do not meet the minimum age requirement.
        </p>
        <p className={styles.note}>
          Please close this tab or window.
        </p>
      </div>
    </div>
  );
}
