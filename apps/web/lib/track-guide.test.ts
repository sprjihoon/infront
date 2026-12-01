import { describe, expect, it } from "vitest";
import { DEFAULT_TRACK_GUIDE, normalizeTrackGuide } from "./track-guide";

describe("normalizeTrackGuide", () => {
  it("keeps a card section and drops an empty one", () => {
    const guide = normalizeTrackGuide({
      sections: [
        {
          title: "  EMS란  ",
          intro: "설명",
          tabs: [{
            label: "",
            groups: [{
              title: "",
              subtitle: "",
              cards: [{ title: "  나라마다  ", badge: "참고", body: "본문" }],
            }],
          }],
        },
        { title: "빈 항목", tabs: [{ label: "없음", groups: [] }] },
      ],
    });
    expect(guide.sections).toHaveLength(1);
    expect(guide.sections[0].title).toBe("EMS란");
    expect(guide.sections[0].tabs[0].groups[0].cards[0]).toMatchObject({
      title: "나라마다",
      badge: "참고",
      body: "본문",
    });
  });

  it("keeps a table tab", () => {
    const guide = normalizeTrackGuide({
      sections: [{
        title: "배송기간",
        intro: "",
        tabs: [{
          label: "나라별",
          note: "통관 제외",
          table: {
            headers: ["목적지", "기간", ""],
            rows: [["US 미국", "3~4일"], ["", ""]],
          },
        }],
      }],
    });
    expect(guide.sections[0].tabs[0].table).toEqual({
      headers: ["목적지", "기간"],
      rows: [["US 미국", "3~4일"]],
    });
    expect(guide.sections[0].tabs[0].note).toBe("통관 제외");
  });

  it("falls back when nothing was saved", () => {
    expect(normalizeTrackGuide({ sections: [] }).sections.length).toBe(DEFAULT_TRACK_GUIDE.sections.length);
    expect(DEFAULT_TRACK_GUIDE.sections[0].tabs.map((item) => item.label)).toEqual([
      "상태 문구",
      "진행 단계",
      "상세 항목",
      "알아두기",
    ]);
  });
});
