"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { DEFAULT_TRACK_GUIDE, type GuideBlock } from "@/lib/track-guide";

export default function TrackGuideSettingsPage() {
  const [blocks, setBlocks] = useState<GuideBlock[]>(DEFAULT_TRACK_GUIDE.blocks);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings/track-guide")
      .then((res) => res.json())
      .then((data: { blocks?: GuideBlock[]; error?: string }) => {
        if (data.blocks?.length) setBlocks(data.blocks);
        else if (data.error) setError(data.error);
      })
      .catch(() => setError("안내를 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, []);

  function update(index: number, patch: Partial<GuideBlock>) {
    setBlocks((current) => current.map((block, i) => (i === index ? { ...block, ...patch } : block)));
    setSaved(false);
    setError("");
  }

  function move(index: number, direction: -1 | 1) {
    setBlocks((current) => {
      const next = index + direction;
      if (next < 0 || next >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(next, 0, item);
      return copy;
    });
    setSaved(false);
  }

  function remove(index: number) {
    setBlocks((current) => current.filter((_, i) => i !== index));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings/track-guide", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blocks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장 실패");
      setBlocks(data.blocks);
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
          <p className="text-sm text-gray-500 mt-1">
            고객 배송조회 아래에 나오는 안내입니다. 한 줄에 `항목 | 값`을 두 줄 이상 이어서 쓰면 표로 보입니다.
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
      {saved && <p className="text-sm text-green-700">저장했습니다. 고객 화면에 바로 반영됩니다.</p>}

      {loading ? (
        <p className="text-sm text-gray-500">불러오는 중</p>
      ) : (
        blocks.map((block, index) => (
          <section key={index} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-gray-900">{index + 1}번째</h2>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(index, -1)} className="p-1 text-gray-500" aria-label="위로">
                  <ArrowUp size={16} />
                </button>
                <button type="button" onClick={() => move(index, 1)} className="p-1 text-gray-500" aria-label="아래로">
                  <ArrowDown size={16} />
                </button>
                <button type="button" onClick={() => remove(index)} className="p-1 text-red-600" aria-label="삭제">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <label className="block text-xs text-gray-500">
              제목
              <input
                value={block.title}
                onChange={(event) => update(index, { title: event.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              />
            </label>
            <label className="block text-xs text-gray-500">
              내용
              <textarea
                value={block.body}
                onChange={(event) => update(index, { body: event.target.value })}
                rows={8}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              />
            </label>
          </section>
        ))
      )}

      {!loading && (
        <button
          type="button"
          onClick={() => {
            setBlocks((current) => [...current, { title: "", body: "" }]);
            setSaved(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700"
        >
          <Plus size={14} />
          안내 추가
        </button>
      )}
    </div>
  );
}
