"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { DEFAULT_TRACK_GUIDE, guidePieces, type GuideBlock } from "@/lib/track-guide";

type TrackEvent = {
  time: string;
  status: string;
  plain: string;
  location: string;
  detail: string;
  count: number;
};

type TrackStep = { id: string; label: string; state: "done" | "current" | "todo" };

type TrackResponse = {
  found: boolean;
  carrier: string | null;
  kind: string;
  hint: string;
  delivered: boolean;
  steps: TrackStep[];
  latest: TrackEvent | null;
  events: TrackEvent[];
  localOffice: { name: string; href: string } | null;
  error?: string;
};

function carrierLinks(no: string) {
  const q = encodeURIComponent(no);
  return [
    { name: "우체국 EMS", href: `https://service.epost.go.kr/trace.RetrieveEmsRigiTraceList.comm?ems_gubun=E&POST_CODE=${q}` },
    { name: "FedEx", href: `https://www.fedex.com/fedextrack/?trknbr=${q}` },
    { name: "UPS", href: `https://www.ups.com/track?tracknum=${q}` },
    { name: "DHL", href: `https://www.dhl.com/kr-ko/home/tracking.html?tracking-id=${q}` },
  ];
}

export default function TrackPage() {
  const router = useRouter();
  const [no, setNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResponse | null>(null);
  const [lookedUp, setLookedUp] = useState("");
  const [guide, setGuide] = useState<GuideBlock[]>(DEFAULT_TRACK_GUIDE.blocks);

  useEffect(() => {
    fetch("/api/track/guide")
      .then((res) => res.json())
      .then((data: { blocks?: GuideBlock[] }) => {
        if (data.blocks?.length) setGuide(data.blocks);
      })
      .catch(() => {});
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = no.replace(/[\s-]/g, "");
    setError("");
    setResult(null);
    if (!/^[A-Za-z0-9]{8,35}$/.test(value)) {
      setError("영문과 숫자 8자 이상으로 입력해 주세요.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/track?no=${encodeURIComponent(value)}`);
      const json = await res.json() as TrackResponse;
      if (!res.ok) {
        setError(json.error ?? "조회에 실패했습니다.");
        return;
      }
      setLookedUp(value.toUpperCase());
      setResult(json);
    } catch {
      setError("조회에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  const outside = result?.kind === "fedex" || result?.kind === "ups";

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => router.back()} className="p-1 -ml-1">
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-gray-900">배송조회</h1>
            <p className="text-[11px] text-gray-400">우체국 EMS · 국내 등기</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="px-4 py-4 space-y-3">
        <label className="block text-xs font-semibold text-gray-500">운송장 번호</label>
        <div className="flex gap-2">
          <input
            value={no}
            onChange={(e) => setNo(e.target.value)}
            placeholder="EG123456789KR"
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
            autoCapitalize="characters"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label="조회"
            className="flex items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "조회" : <Search size={18} />}
          </button>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          EMS는 영문 2자리, 숫자 9자리, 영문 2자리입니다. 국내 등기는 숫자 13자리입니다. 띄어쓰기와 하이픈은 지우고 조회합니다.
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}

        {result && (
          <section className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
            <p className="text-sm font-bold text-gray-900">
              {outside
                ? result.hint
                : result.found
                  ? (result.latest?.plain ?? "조회됨")
                  : "이 번호의 기록이 없습니다"}
            </p>
            {result.found && result.latest && (
              <p className="text-xs text-gray-500">
                최종 확인 {result.latest.time}
                {result.latest.location ? ` · ${result.latest.location}` : ""}
              </p>
            )}
            {result.hint && result.found && <p className="text-xs text-gray-500">{result.hint}</p>}
            {!result.found && !outside && result.hint && (
              <p className="text-xs text-gray-500">{result.hint}</p>
            )}

            {result.found && (
              <div className={`grid gap-1 ${result.steps.length === 4 ? "grid-cols-4" : "grid-cols-5"}`}>
                {result.steps.map((step) => (
                  <p
                    key={step.id}
                    className={`rounded-lg px-1 py-2 text-center text-[10px] font-semibold leading-tight ${
                      step.state === "current"
                        ? "bg-gray-900 text-white"
                        : step.state === "done"
                          ? "bg-gray-100 text-gray-900"
                          : "bg-gray-50 text-gray-300"
                    }`}
                  >
                    {step.label}
                  </p>
                ))}
              </div>
            )}

            {result.events.map((event, i) => (
              <div key={`${event.time}-${i}`} className="border-t border-gray-100 pt-2">
                <p className="text-sm font-semibold text-gray-800">
                  {event.plain}
                  {event.count > 1 ? ` · ${event.count}번` : ""}
                </p>
                <p className="text-xs text-gray-500">{[event.time, event.location].filter(Boolean).join(" · ")}</p>
                {event.status && event.status !== event.plain && (
                  <p className="text-xs text-gray-400 mt-0.5">우체국 표기: {event.status}</p>
                )}
              </div>
            ))}

            {result.localOffice && (
              <a
                href={result.localOffice.href}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-gray-100 py-3 text-center text-sm font-semibold text-gray-800"
              >
                {result.localOffice.name}에서 보기
              </a>
            )}
            {result.found && (
              <p className="text-xs text-gray-400 leading-relaxed">
                한국 안 기록은 한국 시간입니다. 해외 도착 뒤는 그 나라 시간이고, 비행기 출발만 우체국이 한국 시간이라고 적습니다.
              </p>
            )}
          </section>
        )}

        {lookedUp && (
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 mb-2">운송사에서 보기</p>
            <div className="grid grid-cols-2 gap-2">
              {carrierLinks(lookedUp).map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-gray-100 py-3 text-center text-sm font-semibold text-gray-800"
                >
                  {link.name}
                </a>
              ))}
            </div>
          </section>
        )}

        {guide.map((block, blockIndex) => (
          <section key={`${block.title}-${blockIndex}`} className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-gray-900">{block.title}</h2>
            {guidePieces(block.body).map((piece, index) => (
              piece.type === "text" ? (
                <p key={index} className="text-xs text-gray-500 leading-relaxed whitespace-pre-line">{piece.text}</p>
              ) : (
                <div key={index} className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400">
                        {piece.rows[0].map((cell, cellIndex) => (
                          <th key={cellIndex} className="py-1.5 pr-3 font-semibold">{cell}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {piece.rows.slice(1).map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-b border-gray-50 text-gray-700">
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="py-1.5 pr-3 align-top">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ))}
          </section>
        ))}
      </form>
    </div>
  );
}
