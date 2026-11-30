"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { DEFAULT_HERO, HERO_TONES, type HeroSlide, type HeroTone } from "@/lib/home-hero";

const TONE_LABEL: Record<HeroTone, string> = {
  amber: "노랑",
  ink: "검정",
  white: "흰색",
};

export default function HeroSettingsPage() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HERO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings/hero")
      .then((res) => res.json())
      .then((data: { slides?: HeroSlide[]; error?: string }) => {
        if (data.slides?.length === 3) setSlides(data.slides);
        else if (data.error) setError(data.error);
      })
      .catch(() => setError("배너를 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, []);

  function update(index: number, patch: Partial<HeroSlide>) {
    setSlides((current) => current.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)));
    setSaved(false);
    setError("");
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장 실패");
      setSlides(data.slides);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">메인 배너</h1>
          <p className="text-sm text-gray-500 mt-1">고객 홈 히어로 3장입니다. 저장하면 바로 바뀝니다.</p>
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

      {loading ? (
        <p className="text-sm text-gray-500">불러오는 중</p>
      ) : (
        slides.map((slide, index) => (
          <section key={index} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">{index + 1}번째</h2>
            <label className="block text-xs text-gray-500">
              제목
              <input
                value={slide.title}
                onChange={(event) => update(index, { title: event.target.value })}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              />
            </label>
            <label className="block text-xs text-gray-500">
              설명
              <textarea
                value={slide.body}
                onChange={(event) => update(index, { body: event.target.value })}
                rows={2}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-gray-500">
                버튼
                <input
                  value={slide.cta}
                  onChange={(event) => update(index, { cta: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </label>
              <label className="block text-xs text-gray-500">
                이동 경로
                <input
                  value={slide.href}
                  onChange={(event) => update(index, { href: event.target.value })}
                  placeholder="/send"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
                />
              </label>
            </div>
            <label className="block text-xs text-gray-500">
              배경
              <select
                value={slide.tone}
                onChange={(event) => update(index, { tone: event.target.value as HeroTone })}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              >
                {HERO_TONES.map((tone) => (
                  <option key={tone} value={tone}>{TONE_LABEL[tone]}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-gray-500">
              이미지 주소 (없으면 배경색)
              <input
                value={slide.imageUrl}
                onChange={(event) => update(index, { imageUrl: event.target.value })}
                placeholder="https://"
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
              />
            </label>
          </section>
        ))
      )}
    </div>
  );
}
