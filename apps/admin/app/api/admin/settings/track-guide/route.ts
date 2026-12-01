import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { TRACK_GUIDE_KEY, normalizeTrackGuide } from "@/lib/track-guide";

/** GET /api/admin/settings/track-guide */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await adminDb
    .from("admin_config")
    .select("value")
    .eq("key", TRACK_GUIDE_KEY)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data?.value ? normalizeTrackGuide(data.value) : normalizeTrackGuide(null));
}

/** PUT /api/admin/settings/track-guide */
export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await req.json();
    const guide = normalizeTrackGuide(body);
    const { error } = await adminDb.from("admin_config").upsert({
      key: TRACK_GUIDE_KEY,
      value: guide,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return NextResponse.json(guide);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "저장 실패" },
      { status: 400 },
    );
  }
}
