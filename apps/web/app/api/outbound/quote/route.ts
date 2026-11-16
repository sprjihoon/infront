import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { quoteOutboundStorageFee } from "@/lib/storage/resolve-inbound";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) =>
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "로그인이 필요합니다" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parcelIds = Array.isArray(body.parcel_ids)
    ? body.parcel_ids.filter((id: unknown): id is string => typeof id === "string" && id.length > 0)
    : [];
  if (parcelIds.length === 0) return NextResponse.json({ amount: 0, memo: "" });

  const quote = await quoteOutboundStorageFee(supabase, user.id, parcelIds);
  return NextResponse.json(quote);
}
