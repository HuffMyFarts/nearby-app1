"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./profile.module.css";

interface Props {
  userId: string;
  initialProfile: { display_name: string | null; bio: string | null } | null;
}

export default function ProfileForm({ userId, initialProfile }: Props) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialProfile?.display_name ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const supabase = createClient();
    const { error: err } = await supabase
      .from("profiles")
      .upsert({ id: userId, display_name: displayName, bio, updated_at: new Date().toISOString() });
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      router.push("/nearby");
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.title}>Your profile</h1>
        <p className={styles.body}>Tell people a little about yourself.</p>
        <form onSubmit={handleSave} className={styles.form}>
          <label htmlFor="displayName" className={styles.label}>
            Display name
          </label>
          <input
            id="displayName"
            type="text"
            required
            maxLength={50}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={styles.input}
            placeholder="How you appear to others"
          />
          <label htmlFor="bio" className={styles.label}>
            Bio <span className={styles.optional}>(optional)</span>
          </label>
          <textarea
            id="bio"
            rows={3}
            maxLength={200}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={styles.textarea}
            placeholder="A short intro…"
          />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" disabled={saving} className={styles.button}>
            {saving ? "Saving…" : "Save & continue"}
          </button>
        </form>
      </div>
    </main>
  );
}
