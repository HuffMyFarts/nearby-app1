import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MessagesClient from "./MessagesClient";

export const dynamic = "force-dynamic";

interface Message {
  id: string;
  from_user: string;
  to_user: string;
  body: string;
  created_at: string;
}

interface Conversation {
  partnerId: string;
  partnerName: string | null;
  lastMessage: string;
  lastAt: string;
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ with?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const params = await searchParams;
  const openWith = params.with ?? null;

  // Fetch all messages involving current user
  const { data: msgs, error } = await supabase
    .from("messages")
    .select("id, from_user, to_user, body, created_at")
    .or(`from_user.eq.${user.id},to_user.eq.${user.id}`)
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <main style={{ padding: "2rem", color: "#ededed", background: "#0a0a0a", minHeight: "100vh" }}>
        <p style={{ color: "#f87171" }}>Failed to load messages: {error.message}</p>
      </main>
    );
  }

  const messages: Message[] = msgs ?? [];

  // Build conversation list
  const convMap = new Map<string, Conversation>();
  for (const m of messages) {
    const partnerId = m.from_user === user.id ? m.to_user : m.from_user;
    const existing = convMap.get(partnerId);
    if (!existing || m.created_at > existing.lastAt) {
      convMap.set(partnerId, {
        partnerId,
        partnerName: null, // filled below
        lastMessage: m.body,
        lastAt: m.created_at,
      });
    }
  }

  // Fetch profile names for conversation partners
  const partnerIds = Array.from(convMap.keys());
  if (partnerIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", partnerIds);
    for (const p of profiles ?? []) {
      const conv = convMap.get(p.id);
      if (conv) conv.partnerName = p.display_name;
    }
  }

  const conversations = Array.from(convMap.values()).sort(
    (a, b) => b.lastAt.localeCompare(a.lastAt)
  );

  // If openWith is set but no conversation yet, pre-populate with empty
  let activePartnerName: string | null = null;
  if (openWith) {
    if (!convMap.has(openWith)) {
      const { data: p } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", openWith)
        .single();
      activePartnerName = p?.display_name ?? null;
    } else {
      activePartnerName = convMap.get(openWith)?.partnerName ?? null;
    }
  }

  const threadMessages = openWith
    ? messages.filter(
        (m) =>
          (m.from_user === user.id && m.to_user === openWith) ||
          (m.from_user === openWith && m.to_user === user.id)
      )
    : [];

  return (
    <MessagesClient
      currentUserId={user.id}
      conversations={conversations}
      openWith={openWith}
      activePartnerName={activePartnerName}
      threadMessages={threadMessages}
    />
  );
}
