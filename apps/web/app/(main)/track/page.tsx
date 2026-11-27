"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";

type TrackEvent = { time: string; status: string; location: string; detail: string };

type TrackResponse = {
  found: boolean;
  carrier: string | null;
  delivered: boolean;
  events: TrackEvent[];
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

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = no.trim();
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
      setLookedUp(value);
      setResult(json);
    } catch {
      setError("조회에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3 px-4 py-3">
          <button type="button" onClick={() => router.back()} className="p-1 -ml-1">
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <h1 className="text-base font-semibold text-gray-900">운송장 조회</h1>
        </div>
      </div>

      <form onSubmit={onSubmit} className="px-4 py-4 space-y-3">
        <label className="block text-xs font-semibold text-gray-500">국제 운송장 번호</label>
        <div className="flex gap-2">
          <input
            value={no}
            onChange={(e) => setNo(e.target.value)}
            placeholder="예: EG123456789KR"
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
        {error && <p className="text-sm text-red-600">{error}</p>}

        {result && (
          <section className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
            <p className="text-sm font-bold text-gray-900">
              {result.found
                ? `${result.carrier ?? "배송"} · ${result.delivered ? "배달 완료" : "이동 중"}`
                : "이 번호의 기록이 없습니다"}
            </p>
            {result.events.map((event, i) => (
              <div key={`${event.time}-${i}`} className="border-t border-gray-100 pt-2">
                <p className="text-sm font-semibold text-gray-800">{event.status || "상태"}</p>
                <p className="text-xs text-gray-500">{[event.time, event.location].filter(Boolean).join(" · ")}</p>
                {event.detail && event.detail !== event.status && (
                  <p className="text-xs text-gray-500 mt-0.5">{event.detail}</p>
                )}
              </div>
            ))}
            {!result.found && (
              <p className="text-xs text-gray-500">운송사 페이지에서 같은 번호로 다시 확인할 수 있습니다.</p>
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

        <p className="text-xs text-gray-400">
          로그인 없이 조회합니다. 접수 전 안내는 <Link href="/process" className="text-brand-600 font-semibold">절차</Link>에서 봅니다.
        </p>
      </form>
    </div>
  );
}
