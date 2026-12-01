"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  DEFAULT_TRACK_GUIDE,
  type GuideCard,
  type GuideGroup,
  type GuideSection,
  type GuideTab,
  type GuideTable,
} from "@/lib/track-guide";

const inputClass = "mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900";

function emptyCard(): GuideCard {
  return { title: "", badge: "", body: "" };
}

function emptyTab(): GuideTab {
  return { label: "", groups: [{ title: "", subtitle: "", cards: [emptyCard()] }], table: null, note: "" };
}

export default function TrackGuideSettingsPage() {
  const [sections, setSections] = useState<GuideSection[]>(DEFAULT_TRACK_GUIDE.sections);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings/track-guide")
      .then((res) => res.json())
      .then((data: { sections?: GuideSection[]; error?: string }) => {
        if (data.sections?.length) setSections(data.sections);
        else if (data.error) setError(data.error);
      })
      .catch(() => setError("안내를 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, []);

  function change(next: GuideSection[]) {
    setSections(next);
    setSaved(false);
    setError("");
  }

  function patchSection(index: number, patch: Partial<GuideSection>) {
    change(sections.map((section, i) => (i === index ? { ...section, ...patch } : section)));
  }

  function patchTab(sectionIndex: number, tabIndex: number, patch: Partial<GuideTab>) {
    const section = sections[sectionIndex];
    patchSection(sectionIndex, {
      tabs: section.tabs.map((item, i) => (i === tabIndex ? { ...item, ...patch } : item)),
    });
  }

  function patchGroup(sectionIndex: number, tabIndex: number, groupIndex: number, patch: Partial<GuideGroup>) {
    const tab = sections[sectionIndex].tabs[tabIndex];
    patchTab(sectionIndex, tabIndex, {
      groups: tab.groups.map((item, i) => (i === groupIndex ? { ...item, ...patch } : item)),
    });
  }

  function patchCard(
    sectionIndex: number,
    tabIndex: number,
    groupIndex: number,
    cardIndex: number,
    patch: Partial<GuideCard>,
  ) {
    const group = sections[sectionIndex].tabs[tabIndex].groups[groupIndex];
    patchGroup(sectionIndex, tabIndex, groupIndex, {
      cards: group.cards.map((item, i) => (i === cardIndex ? { ...item, ...patch } : item)),
    });
  }

  function patchTable(sectionIndex: number, tabIndex: number, table: GuideTable) {
    patchTab(sectionIndex, tabIndex, { table });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings/track-guide", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장 실패");
      setSections(data.sections);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">배송조회 안내</h1>
          <p className="mt-1 text-sm text-gray-500">
            고객 배송조회의 탭, 번호 묶음, 카드, 표를 고칩니다. 저장하면 바로 반영됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={loading || saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          저장
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-green-700">저장했습니다.</p>}

      {loading ? <p className="text-sm text-gray-500">불러오는 중</p> : sections.map((section, sectionIndex) => (
        <section key={sectionIndex} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">{sectionIndex + 1}번째 안내</h2>
            <button type="button" onClick={() => change(sections.filter((_, i) => i !== sectionIndex))} className="text-red-600" aria-label="안내 삭제">
              <Trash2 size={16} />
            </button>
          </div>
          <label className="block text-xs text-gray-500">
            제목
            <input value={section.title} onChange={(event) => patchSection(sectionIndex, { title: event.target.value })} className={inputClass} />
          </label>
          <label className="block text-xs text-gray-500">
            도입
            <textarea value={section.intro} rows={2} onChange={(event) => patchSection(sectionIndex, { intro: event.target.value })} className={inputClass} />
          </label>

          {section.tabs.map((item, tabIndex) => (
            <div key={tabIndex} className="space-y-3 rounded-lg border border-gray-100 p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block flex-1 text-xs text-gray-500">
                  탭 이름 (하나뿐이고 비우면 탭이 숨습니다)
                  <input value={item.label} onChange={(event) => patchTab(sectionIndex, tabIndex, { label: event.target.value })} className={inputClass} />
                </label>
                <button
                  type="button"
                  onClick={() => patchSection(sectionIndex, { tabs: section.tabs.filter((_, i) => i !== tabIndex) })}
                  className="mt-4 text-red-600"
                  aria-label="탭 삭제"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {item.groups.map((entry, groupIndex) => (
                <div key={groupIndex} className="space-y-2 rounded-lg bg-gray-50 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs text-gray-500">
                      묶음 제목
                      <input value={entry.title} onChange={(event) => patchGroup(sectionIndex, tabIndex, groupIndex, { title: event.target.value })} className={inputClass} />
                    </label>
                    <label className="block text-xs text-gray-500">
                      묶음 설명
                      <input value={entry.subtitle} onChange={(event) => patchGroup(sectionIndex, tabIndex, groupIndex, { subtitle: event.target.value })} className={inputClass} />
                    </label>
                  </div>
                  {entry.cards.map((guideCard, cardIndex) => (
                    <div key={cardIndex} className="space-y-2 rounded-lg border border-gray-200 bg-white p-3">
                      <div className="grid grid-cols-[1fr_120px_auto] gap-2">
                        <input value={guideCard.title} onChange={(event) => patchCard(sectionIndex, tabIndex, groupIndex, cardIndex, { title: event.target.value })} placeholder="카드 제목" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                        <input value={guideCard.badge} onChange={(event) => patchCard(sectionIndex, tabIndex, groupIndex, cardIndex, { badge: event.target.value })} placeholder="뱃지" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                        <button
                          type="button"
                          aria-label="카드 삭제"
                          onClick={() => patchGroup(sectionIndex, tabIndex, groupIndex, {
                            cards: entry.cards.filter((_, i) => i !== cardIndex),
                          })}
                          className="text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <textarea value={guideCard.body} rows={2} onChange={(event) => patchCard(sectionIndex, tabIndex, groupIndex, cardIndex, { body: event.target.value })} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => patchGroup(sectionIndex, tabIndex, groupIndex, { cards: [...entry.cards, emptyCard()] })}
                    className="text-xs font-semibold text-gray-600"
                  >
                    카드 추가
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => patchTab(sectionIndex, tabIndex, {
                  groups: [...item.groups, { title: "", subtitle: "", cards: [emptyCard()] }],
                })}
                className="text-xs font-semibold text-gray-600"
              >
                묶음 추가
              </button>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">표</p>
                {item.table ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {item.table.headers.map((header, headerIndex) => (
                        <input
                          key={headerIndex}
                          value={header}
                          onChange={(event) => {
                            const headers = item.table!.headers.map((value, i) => (i === headerIndex ? event.target.value : value));
                            patchTable(sectionIndex, tabIndex, { ...item.table!, headers });
                          }}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        />
                      ))}
                    </div>
                    {item.table.rows.map((row, rowIndex) => (
                      <div key={rowIndex} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr)) auto` }}>
                        {row.map((cell, cellIndex) => (
                          <input
                            key={cellIndex}
                            value={cell}
                            onChange={(event) => {
                              const rows = item.table!.rows.map((current, i) => (
                                i === rowIndex
                                  ? current.map((value, j) => (j === cellIndex ? event.target.value : value))
                                  : current
                              ));
                              patchTable(sectionIndex, tabIndex, { ...item.table!, rows });
                            }}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          />
                        ))}
                        <button
                          type="button"
                          aria-label="행 삭제"
                          onClick={() => patchTable(sectionIndex, tabIndex, {
                            ...item.table!,
                            rows: item.table!.rows.filter((_, i) => i !== rowIndex),
                          })}
                          className="text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => patchTable(sectionIndex, tabIndex, {
                        ...item.table!,
                        rows: [...item.table!.rows, item.table!.headers.map(() => "")],
                      })}
                      className="text-xs font-semibold text-gray-600"
                    >
                      행 추가
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => patchTable(sectionIndex, tabIndex, { headers: ["항목", "내용"], rows: [["", ""]] })}
                    className="text-xs font-semibold text-gray-600"
                  >
                    표 추가
                  </button>
                )}
              </div>
              <label className="block text-xs text-gray-500">
                표 아래 설명
                <textarea value={item.note} rows={2} onChange={(event) => patchTab(sectionIndex, tabIndex, { note: event.target.value })} className={inputClass} />
              </label>
            </div>
          ))}
          <button type="button" onClick={() => patchSection(sectionIndex, { tabs: [...section.tabs, emptyTab()] })} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600">
            <Plus size={14} /> 탭 추가
          </button>
        </section>
      ))}

      {!loading && (
        <button
          type="button"
          onClick={() => change([...sections, { title: "", intro: "", tabs: [emptyTab()] }])}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700"
        >
          <Plus size={14} /> 안내 추가
        </button>
      )}
    </div>
  );
}
