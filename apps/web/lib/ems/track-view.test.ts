import { describe, expect, it } from "vitest";
import { buildTrackView, explainStatus, normalizeTrackingNo, trackingKind } from "./track-view";

describe("trackingKind", () => {
  it("reads EMS, premium, domestic, FedEx, and UPS numbers", () => {
    expect(trackingKind(normalizeTrackingNo("eg 123456789 kr"))).toBe("ems");
    expect(trackingKind("UP123456789KR")).toBe("premium");
    expect(trackingKind("7095707332689")).toBe("domestic");
    expect(trackingKind("123456789012")).toBe("fedex");
    expect(trackingKind("1Z999AA10123456784")).toBe("ups");
  });
});

describe("explainStatus", () => {
  it("turns post office phrases into plain stages", () => {
    expect(explainStatus("발송교환국에 도착", "", "ems")).toEqual({
      stage: "domestic",
      plain: "국제우편 센터 도착",
    });
    expect(explainStatus("항공기 출발 (예정, 한국시간)", "", "ems")).toEqual({
      stage: "flight",
      plain: "비행기 출발",
    });
    expect(explainStatus("미배달", "수취인 부재", "ems")).toEqual({
      stage: "local",
      plain: "수취인 부재",
    });
    expect(explainStatus("도착", "", "domestic")).toEqual({ stage: "local", plain: "도착" });
  });
});

describe("buildTrackView", () => {
  it("lights the current step and folds the same record", () => {
    const view = buildTrackView("ems", [
      { time: "20261014100500", status: "접수", location: "북대구우체국", detail: "" },
      { time: "20261015062000", status: "발송교환국에 도착", location: "서울국제우편물류센터", detail: "" },
      { time: "20261015062200", status: "발송교환국에 도착", location: "서울국제우편물류센터", detail: "" },
      { time: "20261016134000", status: "항공기 출발", location: "인천공항", detail: "" },
    ], "EG123456789KR");

    expect(view.events).toHaveLength(3);
    expect(view.events[1].count).toBe(2);
    expect(view.latest?.plain).toBe("비행기 출발");
    expect(view.steps.map((step) => step.state)).toEqual(["done", "done", "current", "todo", "todo"]);
  });

  it("links the destination post when the location names the country", () => {
    const view = buildTrackView("ems", [
      { time: "20261020120000", status: "상대국 도착", location: "미국", detail: "" },
    ], "EG123456789KR");
    expect(view.localOffice?.name).toBe("미국 우체국");
    expect(view.localOffice?.href).toContain("EG123456789KR");
  });
});
