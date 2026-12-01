import { describe, expect, it } from "vitest";
import { DEFAULT_TRACK_GUIDE, guidePieces, normalizeTrackGuide } from "./track-guide";

describe("normalizeTrackGuide", () => {
  it("keeps an edited block and drops an empty one", () => {
    const guide = normalizeTrackGuide({
      blocks: [
        { title: "  배송기간  ", body: "미국 | 3일\n일본 | 2일" },
        { title: " ", body: " " },
      ],
    });
    expect(guide.blocks).toEqual([{ title: "배송기간", body: "미국 | 3일\n일본 | 2일" }]);
  });

  it("falls back when nothing was saved", () => {
    expect(normalizeTrackGuide({ blocks: [] }).blocks.length).toBe(DEFAULT_TRACK_GUIDE.blocks.length);
  });
});

describe("guidePieces", () => {
  it("splits a table from the note under it", () => {
    const pieces = guidePieces("목적지 | 소요일\n미국 | 3~4일\n\n통관은 포함하지 않습니다.");
    expect(pieces).toEqual([
      { type: "table", rows: [["목적지", "소요일"], ["미국", "3~4일"]] },
      { type: "text", text: "통관은 포함하지 않습니다." },
    ]);
  });
});
