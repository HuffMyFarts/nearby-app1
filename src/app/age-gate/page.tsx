"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isOldEnough, markAgeGatePassed } from "@/lib/ageGate";
import styles from "./age-gate.module.css";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function AgeGatePage() {
  const router = useRouter();
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    const y = parseInt(year, 10);

    if (!month || !day || !year) {
      setError("Please enter your full date of birth.");
      return;
    }

    if (isNaN(m) || isNaN(d) || isNaN(y)) {
      setError("Please enter a valid date of birth.");
      return;
    }

    if (y < 1900 || y > new Date().getFullYear()) {
      setError("Please enter a valid birth year.");
      return;
    }

    if (d < 1 || d > 31) {
      setError("Please enter a valid day.");
      return;
    }

    const dob = new Date(y, m - 1, d);

    // Check the date is actually valid (e.g., not Feb 30)
    if (
      dob.getFullYear() !== y ||
      dob.getMonth() !== m - 1 ||
      dob.getDate() !== d
    ) {
      setError("Please enter a valid date of birth.");
      return;
    }

    if (isOldEnough(dob)) {
      markAgeGatePassed();
      router.push("/");
    } else {
      router.push("/underage");
    }
  }

  const currentYear = new Date().getFullYear();

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Age Verification</h1>
        <p className={styles.subtitle}>
          You must be 18 or older to use this app. Please enter your date of birth.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.fields}>
            <div className={styles.field}>
              <label htmlFor="month" className={styles.label}>Month</label>
              <select
                id="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className={styles.select}
                required
              >
                <option value="">Month</option>
                {MONTHS.map((name, i) => (
                  <option key={name} value={String(i + 1)}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="day" className={styles.label}>Day</label>
              <select
                id="day"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className={styles.select}
                required
              >
                <option value="">Day</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="year" className={styles.label}>Year</label>
              <input
                id="year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="YYYY"
                min={1900}
                max={currentYear}
                className={styles.input}
                required
              />
            </div>
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button type="submit" className={styles.button}>
            Continue
          </button>
        </form>

        <p className={styles.legal}>
          By continuing you agree to our{" "}
          <Link href="/terms" className={styles.link}>Terms of Service</Link>
          {" "}and{" "}
          <Link href="/privacy" className={styles.link}>Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
