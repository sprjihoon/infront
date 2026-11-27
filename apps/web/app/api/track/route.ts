import { NextRequest, NextResponse } from "next/server";
import { fetchEmsTraceEvents, isEmsDelivered } from "@/lib/ems/tracking";
import { trackParcel } from "@/lib/tracking/client";

const NUMBER = /^[A-Za-z0-9]{8,35}$/;

export async function GET(req: NextRequest) {
  const no = (req.nextUrl.searchParams.get("no") ?? "").trim();
  if (!NUMBER.test(no)) {
    return NextResponse.json({ error: "운송장 번호는 영문과 숫자 8자 이상입니다." }, { status: 400 });
  }

  const ems = await fetchEmsTraceEvents(no);
  if (ems && ems.length > 0) {
    const events = [...ems].reverse().slice(0, 12).map((e) => ({
      time: e.processDe,
      status: e.processSttus,
      location: e.nowLc ?? "",
      detail: e.detailDc ?? "",
    }));
    return NextResponse.json({
      number: no,
      found: true,
      carrier: "EMS",
      delivered: isEmsDelivered(ems),
      events,
    });
  }

  const tracked = await trackParcel("kr.epost", no);
  if (tracked && (tracked.events.length > 0 || tracked.lastEvent)) {
    const events = (tracked.events.length > 0 ? tracked.events : tracked.lastEvent ? [tracked.lastEvent] : [])
      .slice(0, 12)
      .map((e) => ({
        time: e.time,
        status: e.statusLabel || e.statusCode,
        location: e.location,
        detail: e.description,
      }));
    return NextResponse.json({
      number: no,
      found: true,
      carrier: "우체국",
      delivered: tracked.statusCode === "DELIVERED",
      events,
    });
  }

  return NextResponse.json({
    number: no,
    found: false,
    carrier: null,
    delivered: false,
    events: [],
  });
}
