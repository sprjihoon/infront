import { NextRequest, NextResponse } from "next/server";
import { fetchEmsTraceEvents, isEmsDelivered } from "@/lib/ems/tracking";
import { buildTrackView, kindHint, normalizeTrackingNo, trackingKind, type RawTrackEvent, type TrackKind } from "@/lib/ems/track-view";
import { trackParcel } from "@/lib/tracking/client";

const NUMBER = /^[A-Za-z0-9]{8,35}$/;

function present(kind: TrackKind, carrier: string | null, delivered: boolean, events: RawTrackEvent[], number: string) {
  const view = buildTrackView(kind === "domestic" ? "domestic" : "ems", events, number);
  return {
    number,
    found: events.length > 0,
    carrier,
    kind,
    hint: kindHint(kind),
    delivered,
    steps: view.steps,
    latest: view.latest,
    events: view.events,
    localOffice: view.localOffice,
  };
}

export async function GET(req: NextRequest) {
  const no = normalizeTrackingNo(req.nextUrl.searchParams.get("no") ?? "");
  if (!NUMBER.test(no)) {
    return NextResponse.json({ error: "운송장 번호는 영문과 숫자 8자 이상입니다." }, { status: 400 });
  }

  const kind = trackingKind(no);
  if (kind === "fedex" || kind === "ups") {
    return NextResponse.json(present(kind, kind === "fedex" ? "FedEx" : "UPS", false, [], no));
  }

  const ems = await fetchEmsTraceEvents(no);
  if (ems && ems.length > 0) {
    const events = ems.map((event) => ({
      time: event.processDe,
      status: event.processSttus,
      location: event.nowLc ?? "",
      detail: event.detailDc ?? "",
    }));
    return NextResponse.json(present(kind, "EMS", isEmsDelivered(ems), events, no));
  }

  const tracked = await trackParcel("kr.epost", no);
  if (tracked && (tracked.events.length > 0 || tracked.lastEvent)) {
    const source = tracked.events.length > 0 ? tracked.events : tracked.lastEvent ? [tracked.lastEvent] : [];
    const events = source.map((event) => ({
      time: event.time,
      status: event.statusLabel || event.statusCode,
      location: event.location,
      detail: event.description,
    }));
    return NextResponse.json(present(
      kind === "other" ? "domestic" : kind,
      "우체국",
      tracked.statusCode === "DELIVERED",
      events,
      no,
    ));
  }

  return NextResponse.json(present(kind, null, false, [], no));
}
