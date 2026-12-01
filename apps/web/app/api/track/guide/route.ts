import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { DEFAULT_TRACK_GUIDE, TRACK_GUIDE_KEY, normalizeTrackGuide } from "@/lib/track-guide";

export const dynamic = "force-dynamic";

function createAdminSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!key || !url) return null;
  return createServerClient(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}

/** GET /api/track/guide — 배송조회 안내. 설정이 없으면 기본 문구. */
export async function GET() {
  try {
    const db = createAdminSupabase();
    if (!db) return NextResponse.json(DEFAULT_TRACK_GUIDE);
    const { data, error } = await db
      .from("admin_config")
      .select("value")
      .eq("key", TRACK_GUIDE_KEY)
      .maybeSingle();
    if (error || !data?.value) return NextResponse.json(DEFAULT_TRACK_GUIDE);
    return NextResponse.json(normalizeTrackGuide(data.value));
  } catch {
    return NextResponse.json(DEFAULT_TRACK_GUIDE);
  }
}
