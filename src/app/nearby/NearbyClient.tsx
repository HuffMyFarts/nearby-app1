"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import styles from "./nearby.module.css";

interface NearbyRow {
  user_id: string;
  distance_miles: number;
  display_name: string | null;
  bio: string | null;
}

interface Props {
  user: User;
  rows: NearbyRow[];
  needsLocation?: boolean;
  error?: string;
}

// Client-side rate-limit: 30 s between location updates
const MIN_UPDATE_MS = 30_000;

const FEET_PER_MILE = 5280;

export default function NearbyClient({ rows, needsLocation, error }: Props) {
  const [locStatus, setLocStatus] = useState<string | null>(null);
  const lastUpdateRef = useRef<number>(0);

  async function shareLocation() {
    const now = Date.now();
    if (now - lastUpdateRef.current < MIN_UPDATE_MS) {
      setLocStatus("Please wait before updating location again.");
      return;
    }

    if (!navigator.geolocation) {
      setLocStatus("Geolocation is not supported by your browser.");
      return;
    }

    setLocStatus("Getting location…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const res = await fetch("/api/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat, lng }),
        });
        if (res.ok) {
          lastUpdateRef.current = Date.now();
          setLocStatus("Location updated! Refresh to see nearby people.");
        } else {
          const body = await res.json().catch(() => ({}));
          setLocStatus(`Failed: ${(body as { error?: string }).error ?? res.statusText}`);
        }
      },
      (err) => setLocStatus(`Location error: ${err.message}`)
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1 className={styles.title}>Nearby</h1>
        <div className={styles.nav}>
          <Link href="/messages" className={styles.navLink}>Messages</Link>
          <Link href="/account" className={styles.navLink}>Account</Link>
        </div>
      </div>

      <div className={styles.actions}>
        <button onClick={shareLocation} className={styles.locButton}>
          Share / update my location
        </button>
        {locStatus && <p className={styles.locStatus}>{locStatus}</p>}
      </div>

      {error && <p className={styles.error}>Error loading nearby users: {error}</p>}

      {needsLocation && (
        <p className={styles.empty}>
          Share your location above to see who&apos;s nearby.
        </p>
      )}

      {!needsLocation && rows.length === 0 && !error && (
        <p className={styles.empty}>No one within 25 miles yet.</p>
      )}

      <ul className={styles.list}>
        {rows.map((row) => (
          <li key={row.user_id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.name}>{row.display_name}</span>
              <span className={styles.distance}>
                {row.distance_miles < 1
                  ? `${(row.distance_miles * FEET_PER_MILE).toFixed(0)} ft`
                  : `${row.distance_miles.toFixed(1)} mi`}
              </span>
            </div>
            {row.bio && <p className={styles.bio}>{row.bio}</p>}
            <Link
              href={`/messages?with=${row.user_id}`}
              className={styles.msgLink}
            >
              Message
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
