import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { coarsenLocation } from "@/lib/location";

// Server-side minimum interval between location updates (ms)
const MIN_UPDATE_INTERVAL_MS = 30_000; // 30 seconds

// In-process rate-limit store (reset on cold start; sufficient for MVP)
const lastUpdate = new Map<string, number>();

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Server-side rate limit
  const now = Date.now();
  const last = lastUpdate.get(user.id) ?? 0;
  if (now - last < MIN_UPDATE_INTERVAL_MS) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  lastUpdate.set(user.id, now);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { lat, lng } = body as { lat?: unknown; lng?: unknown };
  if (typeof lat !== "number" || typeof lng !== "number") {
    return NextResponse.json({ error: "lat and lng must be numbers" }, { status: 400 });
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const { lat: roundedLat, lng: roundedLng } = coarsenLocation(lat, lng);

  const { error } = await supabase.from("user_locations").upsert({
    user_id: user.id,
    geog: `POINT(${roundedLng} ${roundedLat})`,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
