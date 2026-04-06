"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import styles from "./account.module.css";

interface Profile {
  display_name: string | null;
  bio: string | null;
}

interface Props {
  user: User;
  profile: Profile | null;
}

export default function AccountClient({ user, profile }: Props) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.title}>Account</h1>
        <p className={styles.email}>{user.email}</p>
        {profile?.display_name && (
          <p className={styles.name}>{profile.display_name}</p>
        )}
        {profile?.bio && <p className={styles.bio}>{profile.bio}</p>}
        <div className={styles.actions}>
          <button
            onClick={() => router.push("/onboarding/profile")}
            className={styles.secondary}
          >
            Edit profile
          </button>
          <button onClick={handleSignOut} className={styles.danger}>
            Sign out
          </button>
        </div>
      </div>
    </main>
  );
}
