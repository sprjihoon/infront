import { describe, expect, it } from "vitest";
import { parseSendService, sendIntentNote, sendIntentQuery } from "./send-intent";

describe("parseSendService", () => {
  it("accepts order codes and calculator ids", () => {
    expect(parseSendService("EMS_PREMIUM")).toBe("EMS_PREMIUM");
    expect(parseSendService("ems-premium")).toBe("EMS_PREMIUM");
    expect(parseSendService("ems-doc")).toBe("EMS");
    expect(parseSendService("k-packet")).toBe("KPACKET");
    expect(parseSendService("ups")).toBeNull();
  });
});

describe("sendIntentQuery", () => {
  it("keeps purpose, service, country, and a short item", () => {
    const q = new URLSearchParams(sendIntentQuery({
      service: "EMS",
      country: "jp",
      item: "  티셔츠  ",
    }));
    expect(q.get("purpose")).toBe("shipping");
    expect(q.get("service")).toBe("EMS");
    expect(q.get("country")).toBe("JP");
    expect(q.get("item")).toBe("티셔츠");
  });
});

describe("sendIntentNote", () => {
  it("joins the parts the warehouse should see", () => {
    expect(sendIntentNote("EMS", "일본", "티셔츠")).toBe("해외 보내기 · EMS · 일본 · 티셔츠");
  });
});
