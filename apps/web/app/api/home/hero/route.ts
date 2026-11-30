import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { DEFAULT_HERO, HOME_HERO_KEY, normalizeHeroSlides } from "@/lib/home-hero";

export const dynamic = "force-dynamic";

function createAdminSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!key || !url) return null;
  return createServerClient(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}

/** GET /api/home/hero — 메인 히어로 3장. 설정이 없으면 기본 문구. */
export async function GET() {
  try {
    const db = createAdminSupabase();
    if (!db) {
      return NextResponse.json({ slides: DEFAULT_HERO });
    }
    const { data, error } = await db
      .from("admin_config")
      .select("value")
      .eq("key", HOME_HERO_KEY)
      .maybeSingle();
    if (error || !data?.value) {
      return NextResponse.json({ slides: DEFAULT_HERO });
    }
    return NextResponse.json({ slides: normalizeHeroSlides(data.value) });
  } catch {
    return NextResponse.json({ slides: DEFAULT_HERO });
  }
}
