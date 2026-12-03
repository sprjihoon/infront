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
    expect(guide.sections[0].title).toBe("EMS 참고 자료");
    expect(guide.sections[0].tabs[0].label).toBe("EMS란");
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

  it("shows EMS and EMS premium together without service tabs", () => {
    const guide = normalizeTrackGuide({
      sections: [{
        title: "우체국 EMS 배송기간",
        intro: "옛 안내",
        tabs: [
          { label: "나라별", table: { headers: ["목적지", "우체국 EMS"], rows: [["US 미국", "3~4일"]] } },
          { label: "서비스별", groups: [{ title: "", subtitle: "", cards: [{ title: "우체국 EMS", badge: "4~7일", body: "" }] }] },
        ],
      }],
    });
    const section = guide.sections.find((item) => item.title === "EMS 참고 자료");
    const delivery = section?.tabs.find((item) => item.label === "우체국 EMS 배송기간");
    expect(delivery?.table?.headers).toEqual(["목적지", "우체국 EMS", "EMS 프리미엄"]);
    expect(delivery?.table?.rows[0]).toEqual(["US 미국", "3~4일", "3~4일"]);
  });

  it("puts the delivery table directly above size limits and the help sections last", () => {
    const guide = normalizeTrackGuide({
      sections: [
        { title: "나라별 최대 규격", tabs: [{ label: "", table: { headers: ["국가", "중량"], rows: [["미국", "30kg"]] } }] },
        { title: "조회가 안 될 때", tabs: [{ label: "", groups: [{ title: "", subtitle: "", cards: [{ title: "접수 직후", badge: "", body: "다시 조회" }] }] }] },
        { title: "우체국 EMS 배송기간", tabs: [{ label: "", table: { headers: ["목적지", "우체국 EMS", "EMS 프리미엄"], rows: [["US 미국", "3~4일", "3~4일"]] } }] },
        { title: "문의처", tabs: [{ label: "", groups: [{ title: "", subtitle: "", cards: [{ title: "고객센터", badge: "", body: "문의" }] }] }] },
        { title: "자주 묻는 질문", tabs: [{ label: "", groups: [{ title: "", subtitle: "", cards: [{ title: "시간", badge: "", body: "현지" }] }] }] },
      ],
    });
    expect(guide.sections.map((section) => section.title)).toEqual([
      "EMS 참고 자료",
      "조회가 안 될 때",
      "자주 묻는 질문",
      "문의처",
    ]);
    expect(guide.sections[0].tabs.map((item) => item.label)).toEqual(["나라별 최대 규격", "우체국 EMS 배송기간"]);
  });

  it("bundles size and volume into one reference section", () => {
    const guide = normalizeTrackGuide({
      sections: [
        { title: "나라별 최대 규격", tabs: [{ label: "", table: { headers: ["국가", "중량"], rows: [["미국", "30kg"]] } }] },
        { title: "길이·부피 계산", tabs: [{ label: "", table: { headers: ["항목", "계산식"], rows: [["부피중량", "가로 x 세로 x 높이 / 6,000"]] } }] },
      ],
    });
    expect(guide.sections.map((section) => section.title)).toEqual(["EMS 참고 자료"]);
    expect(guide.sections[0].tabs.map((item) => item.label)).toEqual(["나라별 최대 규격", "길이·부피 계산"]);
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
