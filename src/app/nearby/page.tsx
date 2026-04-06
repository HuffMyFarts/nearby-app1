import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NearbyClient from "./NearbyClient";

const NEARBY_MILES = 25;

export const dynamic = "force-dynamic";

interface NearbyRow {
  user_id: string;
  distance_miles: number;
  display_name: string | null;
  bio: string | null;
}

export default async function NearbyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch current user's location
  const { data: myLocation } = await supabase
    .from("user_locations")
    .select("geog")
    .eq("user_id", user.id)
    .single();

  if (!myLocation) {
    return <NearbyClient user={user} rows={[]} needsLocation />;
  }

  // Fetch blocked users (both directions)
  const { data: blocksOut } = await supabase
    .from("blocks")
    .select("blocked")
    .eq("blocker", user.id);
  const { data: blocksIn } = await supabase
    .from("blocks")
    .select("blocker")
    .eq("blocked", user.id);

  const blockedIds = [
    ...(blocksOut ?? []).map((b) => b.blocked),
    ...(blocksIn ?? []).map((b) => b.blocker),
  ];

  // PostGIS nearby query via RPC (raw SQL via rpc not available in anon client,
  // so we use a manual approach: fetch all locations and filter/sort in JS for
  // the MVP — this is acceptable for small user counts and avoids needing a
  // custom Postgres function on first deploy.
  //
  // For production scale, create a Postgres function and call supabase.rpc().
  const { data: allLocations, error } = await supabase
    .from("user_locations")
    .select("user_id, geog");

  if (error) {
    return <NearbyClient user={user} rows={[]} error={error.message} />;
  }

  // Parse and compute distances on the server
  const { distanceMiles } = await import("@/lib/location");

  // geog comes back as a GeoJSON string from Supabase
  function parsePoint(geog: unknown): { lat: number; lng: number } | null {
    if (typeof geog === "string") {
      try {
        const obj = JSON.parse(geog) as { type: string; coordinates: number[] };
        if (obj.type === "Point") {
          return { lng: obj.coordinates[0], lat: obj.coordinates[1] };
        }
      } catch {
        // ignore
      }
    }
    if (typeof geog === "object" && geog !== null) {
      const g = geog as { type?: string; coordinates?: number[] };
      if (g.type === "Point" && Array.isArray(g.coordinates)) {
        return { lng: g.coordinates[0], lat: g.coordinates[1] };
      }
    }
    return null;
  }

  const myPoint = parsePoint(myLocation.geog);
  if (!myPoint) {
    return <NearbyClient user={user} rows={[]} needsLocation />;
  }

  const nearbyIds = (allLocations ?? [])
    .filter((loc) => {
      if (loc.user_id === user.id) return false;
      if (blockedIds.includes(loc.user_id)) return false;
      const pt = parsePoint(loc.geog);
      if (!pt) return false;
      return distanceMiles(myPoint.lat, myPoint.lng, pt.lat, pt.lng) <= NEARBY_MILES;
    })
    .map((loc) => {
      const pt = parsePoint(loc.geog)!;
      return {
        user_id: loc.user_id,
        distance_miles: distanceMiles(myPoint.lat, myPoint.lng, pt.lat, pt.lng),
      };
    })
    .sort((a, b) => a.distance_miles - b.distance_miles);

  if (nearbyIds.length === 0) {
    return <NearbyClient user={user} rows={[]} />;
  }

  // Fetch profiles for nearby users
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, bio")
    .in(
      "id",
      nearbyIds.map((n) => n.user_id)
    );

  const profileMap = new Map(
    (profiles ?? []).map((p) => [p.id, p])
  );

  const rows: NearbyRow[] = nearbyIds
    .map(({ user_id, distance_miles }) => {
      const p = profileMap.get(user_id);
      return {
        user_id,
        distance_miles,
        display_name: p?.display_name ?? null,
        bio: p?.bio ?? null,
      };
    })
    .filter((r) => r.display_name); // only show users with a profile set up

  return <NearbyClient user={user} rows={rows} />;
}
