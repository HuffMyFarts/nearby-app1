"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./messages.module.css";

interface Conversation {
  partnerId: string;
  partnerName: string | null;
  lastMessage: string;
  lastAt: string;
}

interface Message {
  id: string;
  from_user: string;
  to_user: string;
  body: string;
  created_at: string;
}

interface Props {
  currentUserId: string;
  conversations: Conversation[];
  openWith: string | null;
  activePartnerName: string | null;
  threadMessages: Message[];
}

// Client-side send throttle: 1 message per 2 seconds per recipient
const SEND_THROTTLE_MS = 2_000;

export default function MessagesClient({
  currentUserId,
  conversations,
  openWith,
  activePartnerName,
  threadMessages: initialThread,
}: Props) {
  const router = useRouter();
  const [thread, setThread] = useState<Message[]>(initialThread);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const lastSentRef = useRef<number>(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!openWith || !body.trim()) return;

    const now = Date.now();
    if (now - lastSentRef.current < SEND_THROTTLE_MS) {
      setSendError("Sending too fast — please wait a moment.");
      return;
    }

    setSendError(null);
    setSending(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("messages")
      .insert({ from_user: currentUserId, to_user: openWith, body: body.trim() })
      .select()
      .single();

    setSending(false);
    if (error) {
      setSendError(error.message);
    } else {
      lastSentRef.current = Date.now();
      setThread((prev) => [...prev, data as Message]);
      setBody("");
      router.refresh();
    }
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <main className={styles.main}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sideHeader}>
          <h2 className={styles.sideTitle}>Messages</h2>
          <a href="/nearby" className={styles.backLink}>← Nearby</a>
        </div>
        {conversations.length === 0 && (
          <p className={styles.empty}>No conversations yet.</p>
        )}
        <ul className={styles.convList}>
          {conversations.map((conv) => (
            <li
              key={conv.partnerId}
              className={`${styles.convItem} ${
                conv.partnerId === openWith ? styles.convActive : ""
              }`}
            >
              <a href={`/messages?with=${conv.partnerId}`} className={styles.convLink}>
                <span className={styles.convName}>
                  {conv.partnerName ?? "Unknown"}
                </span>
                <span className={styles.convPreview}>{conv.lastMessage}</span>
              </a>
            </li>
          ))}
        </ul>
      </aside>

      {/* Thread */}
      <section className={styles.thread}>
        {!openWith ? (
          <div className={styles.noThread}>
            <p>Select a conversation or start one from the Nearby page.</p>
          </div>
        ) : (
          <>
            <div className={styles.threadHeader}>
              <h3 className={styles.threadTitle}>
                {activePartnerName ?? "Chat"}
              </h3>
            </div>
            <div className={styles.messages}>
              {thread.map((m) => (
                <div
                  key={m.id}
                  className={`${styles.bubble} ${
                    m.from_user === currentUserId ? styles.mine : styles.theirs
                  }`}
                >
                  <span className={styles.bubbleBody}>{m.body}</span>
                  <span className={styles.bubbleTime}>{formatTime(m.created_at)}</span>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <form onSubmit={handleSend} className={styles.compose}>
              <input
                type="text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Type a message…"
                className={styles.composeInput}
                maxLength={500}
              />
              <button
                type="submit"
                disabled={sending || !body.trim()}
                className={styles.sendButton}
              >
                {sending ? "…" : "Send"}
              </button>
            </form>
            {sendError && <p className={styles.sendError}>{sendError}</p>}
          </>
        )}
      </section>
    </main>
  );
}
