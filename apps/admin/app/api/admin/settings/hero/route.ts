import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { DEFAULT_HERO, HOME_HERO_KEY, normalizeHeroSlides } from "@/lib/home-hero";

/** GET /api/admin/settings/hero */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await adminDb
    .from("admin_config")
    .select("value")
    .eq("key", HOME_HERO_KEY)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    slides: data?.value ? normalizeHeroSlides(data.value) : DEFAULT_HERO,
  });
}

/** PUT /api/admin/settings/hero */
export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const slides = normalizeHeroSlides(body);
    const { error } = await adminDb.from("admin_config").upsert({
      key: HOME_HERO_KEY,
      value: { slides },
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, slides });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "저장 실패" },
      { status: 400 },
    );
  }
}
