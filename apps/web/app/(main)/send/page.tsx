"use client";

import { FormEvent, Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { COUNTRIES } from "@/components/ui/OverseasAddressPicker";
import { createClient } from "@/lib/supabase/client";
import {
  offersForCountry,
  parseSendService,
  sendIntentQuery,
  type SendServiceCode,
} from "@/lib/send-intent";

const TOP = ["US", "AU", "JP", "CA", "VN", "GB", "SG", "HK", "CN"];

function SendForm() {
  const router = useRouter();
  const params = useSearchParams();
  const modeQuery = params.get("mode");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(
    modeQuery === "agency" || modeQuery === "bundle" ? 2 : 1,
  );
  const [mode, setMode] = useState<"agency" | "bundle">(
    params.get("mode") === "bundle" ? "bundle" : "agency",
  );
  const [country, setCountry] = useState(() => {
    const code = (params.get("country") ?? "US").toUpperCase();
    return COUNTRIES.some((c) => c.code === code) ? code : "US";
  });
  const [service, setService] = useState<SendServiceCode>(
    () => parseSendService(params.get("service")) ?? "EMS",
  );
  const [item, setItem] = useState(params.get("item") ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const offers = useMemo(() => offersForCountry(country), [country]);
  const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? country;
  const top = COUNTRIES.filter((c) => TOP.includes(c.code));

  async function go(dest: string) {
    setPending(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      router.push(user ? dest : `/login?redirect=${encodeURIComponent(dest)}`);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < 4) return;
    if (mode === "agency" && !item.trim()) {
      setError("내용물을 적어 주세요.");
      return;
    }
    const q = sendIntentQuery({ service, country, item, mode });
    if (mode === "bundle") {
      void go(`/bundle?${q}`);
      return;
    }
    void go(`/pickup?${q}`);
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              if (step === 2 && (modeQuery === "agency" || modeQuery === "bundle")) {
                router.push("/inbound");
                return;
              }
              if (step === 1) router.back();
              else setStep((step - 1) as 1 | 2 | 3 | 4);
            }}
            className="p-1 -ml-1"
          >
            <ArrowLeft size={22} className="text-gray-700" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-gray-900">신청하기</h1>
            <p className="text-xs text-gray-400">서비스 선택 · 보내는 방법 · 나라</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="px-4 py-4 space-y-4">
        {step === 1 && (
          <section className="space-y-2">
            <p className="text-sm font-bold text-gray-900">배송 방법을 선택해 주세요</p>
            <button type="button" onClick={() => { setMode("agency"); setStep(2); }} className="w-full rounded-2xl border border-gray-100 bg-white px-4 py-4 text-left">
              <p className="text-sm font-bold text-gray-900">배송대행</p>
              <p className="text-xs text-gray-500 mt-1">포장한 박스를 우체국이 무료로 방문 픽업합니다. 국내와 해외 모두 보낼 수 있습니다.</p>
            </button>
            <button type="button" onClick={() => { setMode("bundle"); setStep(2); }} className="w-full rounded-2xl border border-gray-100 bg-white px-4 py-4 text-left">
              <p className="text-sm font-bold text-gray-900">묶음배송</p>
              <p className="text-xs text-gray-500 mt-1">쇼핑몰 주문을 센터가 받아 합포장합니다. 국내와 해외 모두 보낼 수 있습니다.</p>
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-3">
            <p className="text-sm font-bold text-gray-900">어느 나라로 보내시나요?</p>
            <div className="grid grid-cols-3 gap-2">
              {top.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => { setCountry(c.code); setStep(3); }}
                  className={`rounded-2xl border px-2 py-3 text-sm font-semibold ${country === c.code ? "border-brand-600 bg-brand-50" : "border-gray-100 bg-white"}`}
                >
                  {c.flag} {c.name}
                </button>
              ))}
            </div>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
              ))}
            </select>
            <button type="button" onClick={() => setStep(3)} className="w-full rounded-2xl bg-brand-600 py-3 text-sm font-bold text-white">
              {countryName} 서비스 보기
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-2">
            <p className="text-sm font-bold text-gray-900">{countryName}에 보낼 수 있는 서비스</p>
            {offers.map((row) => (
              <button
                key={row.code}
                type="button"
                onClick={() => { setService(row.code); setStep(4); }}
                className={`w-full rounded-2xl border px-4 py-3 text-left ${service === row.code ? "border-brand-600 bg-brand-50" : "border-gray-100 bg-white"}`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-gray-900">{row.name}</p>
                  <p className="text-xs font-semibold text-brand-700">{row.days}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">{row.desc}</p>
              </button>
            ))}
          </section>
        )}

        {step === 4 && (
          <section className="space-y-3">
            <p className="text-sm font-bold text-gray-900">
              {mode === "agency" ? "우체국 무료 픽업" : "묶음배송 신청"}
            </p>
            {mode === "agency" ? (
              <>
                <p className="text-xs text-gray-500 leading-relaxed">
                  23:59까지 신청하면 다음 영업일에 우체국이 방문합니다. 주말과 공휴일은 빠집니다. 부피 축소와 전체 테이핑은 운임에 포함되고, 카드 수수료는 없습니다.
                </p>
                <input
                  value={item}
                  onChange={(e) => setItem(e.target.value)}
                  placeholder="내용물. 예: 티셔츠 2장"
                  maxLength={80}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none"
                />
              </>
            ) : (
              <p className="text-xs text-gray-500 leading-relaxed">
                신청 뒤 센터 주소를 쇼핑몰 배송지에 적습니다. 입고되면 수량과 상태를 안내하고, 실측 후 운임을 받습니다.
              </p>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={pending} className="w-full rounded-2xl bg-brand-600 py-4 text-sm font-bold text-white disabled:opacity-60">
              {pending ? "이동 중" : mode === "agency" ? "무료 픽업 신청" : "묶음배송 주소 보기"}
            </button>
          </section>
        )}
      </form>
    </div>
  );
}

export default function SendPage() {
  return (
    <Suspense>
      <SendForm />
    </Suspense>
  );
}
