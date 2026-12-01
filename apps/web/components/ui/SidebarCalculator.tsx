"use client";

import { useState } from "react";
import { Calculator, Loader2, RotateCcw, ChevronDown, ChevronUp, Package, FileText, ShieldAlert, Zap, Search } from "lucide-react";
import { getCustomsInfo } from "@/lib/customs-data";
import { snapDocWeightG } from "@/lib/ems/client";
import { formatWeightForUnit, weightToGrams, type WeightUnit } from "@/lib/ems/weight-unit";
import WeightUnitToggle from "@/components/ui/WeightUnitToggle";
import { validateShippingDimensions } from "@/lib/ems/dimension-limits";
import { appendInsuranceQuoteParams } from "@/lib/ems/insurance";
import InsuranceQuoteFields from "@/components/ui/InsuranceQuoteFields";
import { SHIPPING_CALC_SUBTITLE, SHIPPING_CALC_TITLE } from "@/lib/shipping-calc-copy";
import { COUNTRIES } from "@/components/ui/OverseasAddressPicker";

const PARCEL_SERVICES = [
  { id: "ems-parcel",  label: "EMS 비서류",  premiumcd: "31", em_ee: "em", color: "bg-brand-600",    maxW: 30000 },
  { id: "ems-premium", label: "EMS프리미엄", premiumcd: "32", em_ee: "em", color: "bg-violet-600",  maxW: 70000 },
  { id: "k-packet",    label: "K-Packet",   premiumcd: "14", em_ee: "rl", color: "bg-emerald-600", maxW: 2000  },
] as const;

const DOC_SERVICES = [
  { id: "ems-doc", label: "EMS 서류", premiumcd: "31", em_ee: "ee", color: "bg-brand-400", maxW: 2000 },
] as const;

// 인기 12개국 — 그리드 빠른 선택용
const POPULAR_CODES = ["JP","US","CN","AU","CA","GB","DE","SG","TH","VN","HK","TW"];

type ServiceResult = {
  id: string;
  label: string;
  color: string;
  shippingFee: number | null;
  insuranceFee: number | null;
  err: string | null;
  pending?: boolean;
};

const POPULAR = COUNTRIES.filter(c => POPULAR_CODES.includes(c.code));

export default function SidebarCalculator() {
  const [docType, setDocType] = useState<"parcel" | "doc">("parcel");
  const [country, setCountry] = useState("JP");
  const [weight,  setWeight]  = useState("1000");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("g");
  const [length,  setLength]  = useState("");
  const [width,   setWidth]   = useState("");
  const [height,  setHeight]  = useState("");
  const [showMore, setShowMore] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [countrySearchOpen, setCountrySearchOpen] = useState(false);
  const [customsOpen, setCustomsOpen] = useState(false);
  const [insuranceEnabled, setInsuranceEnabled] = useState(false);
  const [insuranceUsd, setInsuranceUsd] = useState("");

  const [loading, setLoading]   = useState(false);
  const [results, setResults]   = useState<ServiceResult[] | null>(null);
  const [error,   setError]     = useState<string | null>(null);

  const volWeight = length && width && height
    ? Math.round(parseFloat(length) * parseFloat(width) * parseFloat(height) / 6)
    : 0;
  const realWeight = weightToGrams(weight, weightUnit);
  const applied = docType === "doc"
    ? snapDocWeightG(realWeight)
    : Math.max(realWeight, volWeight);

  const services = docType === "doc" ? DOC_SERVICES : PARCEL_SERVICES;

  function reset() {
    setResults(null);
    setError(null);
  }

  async function calc() {
    setError(null);
    setResults(null);
    if (realWeight <= 0) { setError("무게를 입력해주세요."); return; }
    if (insuranceEnabled && !(parseFloat(insuranceUsd) > 0)) {
      setError("보험 신고가액(USD)을 입력해주세요.");
      return;
    }

    setLoading(true);
    // 모든 서비스를 pending 상태로 초기화해 즉시 표시
    const initial: ServiceResult[] = services.map(s => ({
      id: s.id, label: s.label, color: s.color, shippingFee: null, insuranceFee: null, err: null, pending: true,
    }));
    setResults([...initial]);

    // 동시 요청 시 우체국 EMS 서버가 오류를 반환하므로 순차 처리
    const out: ServiceResult[] = [...initial];
    const isDoc = docType === "doc";
    const insUsd = parseFloat(insuranceUsd) || 0;
    try {
      for (let i = 0; i < services.length; i++) {
        const s = services[i];
        if (isDoc && realWeight > s.maxW) {
          out[i] = { id: s.id, label: s.label, color: s.color, shippingFee: null, insuranceFee: null, err: `최대 ${s.maxW / 1000}kg 초과` };
          setResults([...out]);
          continue;
        }
        if (applied > s.maxW) {
          out[i] = { id: s.id, label: s.label, color: s.color, shippingFee: null, insuranceFee: null, err: `최대 ${s.maxW / 1000}kg 초과` };
          setResults([...out]);
          continue;
        }
        if (!isDoc && length && width && height) {
          const dimErr = validateShippingDimensions({
            premiumcd: s.premiumcd,
            em_ee: s.em_ee,
            countrycd: country,
            boxlength: parseFloat(length),
            boxwidth: parseFloat(width),
            boxheight: parseFloat(height),
          });
          if (dimErr) {
            out[i] = { id: s.id, label: s.label, color: s.color, shippingFee: null, insuranceFee: null, err: dimErr };
            setResults([...out]);
            continue;
          }
        }
        const baseP = new URLSearchParams({
          premiumcd: s.premiumcd, em_ee: s.em_ee,
          countrycd: country, totweight: String(Math.round(applied)),
          ...(!isDoc && length ? { boxlength: length } : {}),
          ...(!isDoc && width  ? { boxwidth:  width  } : {}),
          ...(!isDoc && height ? { boxheight: height } : {}),
        });
        try {
          // 기본 배송료 (보험 미포함)
          const res1  = await fetch(`/api/ems/quote?${baseP}`);
          const data1 = await res1.json();
          if (!res1.ok) throw new Error(data1.error ?? "조회 실패");
          const shippingFee = data1.totalFee as number;

          // 보험 수수료 = (보험 포함 총액) − 배송료
          let insuranceFee = 0;
          if (insuranceEnabled && insUsd > 0) {
            const insP = new URLSearchParams(baseP);
            appendInsuranceQuoteParams(insP, true, insUsd);
            const res2  = await fetch(`/api/ems/quote?${insP}`);
            const data2 = await res2.json();
            if (!res2.ok) throw new Error(data2.error ?? "조회 실패");
            insuranceFee = Math.max(0, (data2.totalFee as number) - shippingFee);
          }

          out[i] = { id: s.id, label: s.label, color: s.color, shippingFee, insuranceFee, err: null };
        } catch (e) {
          out[i] = { id: s.id, label: s.label, color: s.color, shippingFee: null, insuranceFee: null, err: e instanceof Error ? e.message : "오류" };
        }
        setResults([...out]);
        // 서비스 간 짧은 간격으로 EMS 서버 부하 완화
        if (i < services.length - 1) {
          await new Promise(r => setTimeout(r, 300));
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const selectedCountry = COUNTRIES.find(c => c.code === country);
  const validFees = results?.filter(r => r.shippingFee !== null).map(r => r.shippingFee! + (r.insuranceFee ?? 0)) ?? [];
  const minFee = validFees.length ? Math.min(...validFees) : null;
  const customsInfo = getCustomsInfo(country);
  const isPopular = POPULAR_CODES.includes(country);

  const filteredSearch = countrySearch.trim()
    ? COUNTRIES.filter(c =>
        c.name.includes(countrySearch) ||
        c.code.toLowerCase().includes(countrySearch.toLowerCase())
      )
    : COUNTRIES;

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden select-none">
      {/* 헤더 — 항상 상단 고정 */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-800 px-4 py-3 flex items-center gap-2 shrink-0 min-w-0">
        <Calculator size={16} className="text-white shrink-0" />
        <span className="text-white font-semibold text-sm whitespace-nowrap">{SHIPPING_CALC_TITLE}</span>
        <span className="ml-auto text-white/60 text-xs shrink-0 whitespace-nowrap">{SHIPPING_CALC_SUBTITLE}</span>
      </div>

      {/* 스크롤 영역 */}
      <div className="p-4 space-y-3">

        {/* 서류 / 비서류 */}
        <div>
          <p className="text-[10px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">종류</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => { setDocType("parcel"); reset(); }}
              className={`rounded-lg px-3 py-2 text-sm font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                docType === "parcel"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              <Package size={13} />
              비서류
            </button>
            <button
              onClick={() => { setDocType("doc"); reset(); }}
              className={`rounded-lg px-3 py-2 text-sm font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                docType === "doc"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              <FileText size={13} />
              서류
            </button>
          </div>
        </div>

        {/* 목적국 */}
        <div>
          <p className="text-[10px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wide">목적국</p>

          {/* 인기 국가 그리드 */}
          <div className="grid grid-cols-4 gap-1">
            {POPULAR.slice(0, showMore ? 12 : 8).map(c => (
              <button
                key={c.code}
                onClick={() => { setCountry(c.code); reset(); setCountrySearchOpen(false); }}
                title={c.name}
                className={`rounded-lg py-1.5 text-center text-base transition-all border ${
                  country === c.code
                    ? "border-brand-500 bg-brand-50 scale-105"
                    : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                }`}
              >
                {c.flag}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-1">
            <button
              onClick={() => setShowMore(v => !v)}
              className="text-[10px] text-brand-500 flex items-center gap-0.5"
            >
              {showMore ? <><ChevronUp size={10} />간략히</> : <><ChevronDown size={10} />더보기</>}
            </button>
            <button
              onClick={() => { setCountrySearchOpen(v => !v); setCountrySearch(""); }}
              className="text-[10px] text-gray-400 flex items-center gap-0.5 hover:text-brand-500"
            >
              <Search size={10} />전체 {COUNTRIES.length}개국
            </button>
          </div>

          {/* 전체 국가 검색 */}
          {countrySearchOpen && (
            <div className="mt-1.5 border border-gray-100 rounded-xl overflow-hidden">
              <div className="p-1.5 border-b border-gray-50">
                <input
                  autoFocus
                  placeholder="국가 검색..."
                  value={countrySearch}
                  onChange={e => setCountrySearch(e.target.value)}
                  className="w-full text-xs px-2 py-1.5 bg-gray-50 rounded-lg outline-none"
                />
              </div>
              <div className="max-h-36 overflow-y-auto">
                {filteredSearch.map(c => (
                  <button
                    key={c.code}
                    onClick={() => { setCountry(c.code); reset(); setCountrySearchOpen(false); setCountrySearch(""); }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left hover:bg-brand-50 transition-colors ${
                      c.code === country ? "bg-brand-50 text-brand-700 font-semibold" : "text-gray-700"
                    }`}
                  >
                    <span>{c.flag}</span>
                    <span className="truncate">{c.name}</span>
                    <span className="ml-auto text-[10px] text-gray-400 shrink-0">{c.code}</span>
                  </button>
                ))}
                {filteredSearch.length === 0 && (
                  <p className="text-center text-xs text-gray-400 py-3">검색 결과 없음</p>
                )}
              </div>
            </div>
          )}

          {/* 선택된 국가 표시 (비인기 국가 선택 시 강조) */}
          {selectedCountry && (
            <p className={`text-xs mt-1 ${isPopular ? "text-gray-500" : "text-brand-600 font-semibold"}`}>
              선택: {selectedCountry.flag} {selectedCountry.name} ({selectedCountry.code})
            </p>
          )}
        </div>

        {/* 실중량 */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">실중량</p>
            <WeightUnitToggle
              unit={weightUnit}
              onChange={(next) => {
                const grams = weightToGrams(weight, weightUnit);
                setWeightUnit(next);
                setWeight(grams ? formatWeightForUnit(grams, next) : "");
                reset();
              }}
            />
          </div>
          <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
            <input
              type="number"
              min={weightUnit === "kg" ? "0.001" : "1"}
              step={weightUnit === "kg" ? "0.001" : "1"}
              value={weight}
              onChange={e => { setWeight(e.target.value); reset(); }}
              className="flex-1 bg-transparent text-sm font-medium text-gray-900 outline-none w-0"
              placeholder={weightUnit === "kg" ? "1" : "1000"}
            />
            <span className="text-xs text-gray-400 shrink-0">{weightUnit}</span>
          </div>
        </div>

        {/* 박스 크기 (접기) */}
        <details className="group">
          <summary className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide cursor-pointer flex items-center gap-1 list-none">
            <ChevronDown size={10} className="group-open:rotate-180 transition-transform" />
            박스 크기 (부피중량)
          </summary>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {[
              { label: "가로", val: length, set: setLength },
              { label: "세로", val: width,  set: setWidth  },
              { label: "높이", val: height, set: setHeight },
            ].map(({ label, val, set }) => (
              <div key={label} className="bg-gray-50 rounded-lg border border-gray-100 px-2 py-1.5">
                <p className="text-[9px] text-gray-400">{label}(cm)</p>
                <input
                  type="number" min="0"
                  value={val}
                  onChange={e => { set(e.target.value); reset(); }}
                  className="w-full bg-transparent text-xs font-medium text-gray-900 outline-none"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
          {volWeight > 0 && (
            <p className="text-[10px] text-brand-600 mt-1.5">
              부피중량 {volWeight.toLocaleString()}g · 적용 {applied.toLocaleString()}g
            </p>
          )}
        </details>

        <InsuranceQuoteFields
          compact
          enabled={insuranceEnabled}
          onEnabledChange={(v) => { setInsuranceEnabled(v); reset(); }}
          usdAmount={insuranceUsd}
          onUsdAmountChange={(v) => { setInsuranceUsd(v); reset(); }}
        />

        {/* 계산 버튼 */}
        <button
          onClick={calc}
          disabled={loading}
          className="w-full bg-brand-600 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-60"
        >
          {loading
            ? <><Loader2 size={14} className="animate-spin" />계산 중...</>
            : <><Calculator size={14} />배송비 계산</>
          }
        </button>

        {/* 에러 */}
        {error && (
          <p className="text-xs text-red-500 text-center">{error}</p>
        )}

        {/* 결과 */}
        {results && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between mb-0.5">
              <p className="text-[10px] text-gray-400">
                {selectedCountry?.flag} {selectedCountry?.name} · {docType === "doc" ? "서류" : "비서류"} · {applied.toLocaleString()}g
              </p>
              <button onClick={reset} className="text-gray-300 hover:text-gray-500">
                <RotateCcw size={12} />
              </button>
            </div>
            {results.map(r => {
              const total = r.shippingFee !== null ? r.shippingFee + (r.insuranceFee ?? 0) : null;
              const isCheapest = total !== null && total === minFee && validFees.length > 1;
              return (
                <div
                  key={r.id}
                  className={`rounded-xl px-3 py-2 border flex items-center justify-between ${
                    isCheapest ? "bg-brand-50 border-brand-200" : "bg-gray-50 border-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${r.color}`} />
                    <span className="text-xs text-gray-600 truncate">{r.label}</span>
                    {isCheapest && (
                      <span className="text-[9px] bg-brand-500 text-white px-1 py-0.5 rounded font-bold shrink-0">최저</span>
                    )}
                  </div>
                  {r.pending ? (
                    <Loader2 size={13} className="animate-spin text-gray-300 shrink-0 ml-2" />
                  ) : r.err ? (
                    <span className="text-[10px] text-gray-400 shrink-0 ml-2">{r.err}</span>
                  ) : r.insuranceFee! > 0 ? (
                    <div className="text-right shrink-0 ml-2 space-y-0.5">
                      <div className="flex items-center justify-end gap-1 text-[10px] text-gray-500">
                        <span>배송료</span>
                        <span className="font-bold text-gray-900">{r.shippingFee!.toLocaleString()}원</span>
                      </div>
                      <div className="flex items-center justify-end gap-1 text-[10px] text-blue-500">
                        <span>보험료</span>
                        <span className="font-bold">{r.insuranceFee!.toLocaleString()}원</span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm font-bold text-gray-900 shrink-0 ml-2">{r.shippingFee!.toLocaleString()}원</span>
                  )}
                </div>
              );
            })}
            <p className="text-[10px] text-gray-400 text-center pt-0.5">
              {insuranceEnabled ? "배송료 · 보험료 별도 표시 · " : ""}
              실제 접수 시 우체국 요금 기준으로 확정
            </p>
          </div>
        )}
      </div>

        {/* 통관 정보 — 스크롤 영역 안에 포함 */}
        {customsInfo && (
          <div className="border-t border-gray-100">
            <button
              onClick={() => setCustomsOpen(v => !v)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <ShieldAlert size={13} className="text-orange-500" />
                <span className="text-xs font-semibold text-gray-700">통관 정보</span>
                <span className="text-[10px] text-gray-400">
                  {selectedCountry ? `${selectedCountry.flag} ${selectedCountry.name}` : country}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-medium text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                  면세 {customsInfo.dutyFree.split(" ")[0]}
                </span>
                {customsOpen
                  ? <ChevronUp size={12} className="text-gray-400" />
                  : <ChevronDown size={12} className="text-gray-400" />}
              </div>
            </button>

            {customsOpen && (
              <div className="px-4 pb-4 space-y-2.5">
                {/* 면세한도 */}
                <div className="bg-brand-50 rounded-xl px-3 py-2 border border-brand-100">
                  <p className="text-[10px] font-bold text-brand-700 mb-0.5">💰 면세한도</p>
                  <p className="text-sm font-bold text-brand-900">{customsInfo.dutyFree}</p>
                  {customsInfo.dutyFreeNote && (
                    <p className="text-[10px] text-brand-600 mt-0.5 leading-relaxed">{customsInfo.dutyFreeNote}</p>
                  )}
                </div>

                {/* 배터리 */}
                <div className="flex items-start gap-2 bg-violet-50 rounded-xl px-3 py-2 border border-violet-100">
                  <Zap size={11} className="text-violet-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-violet-700 mb-0.5">리튬배터리</p>
                    <p className="text-[10px] text-violet-700">{customsInfo.batteryLimit}</p>
                  </div>
                </div>

                {/* 유의사항 */}
                {customsInfo.customsNote && (
                  <p className="text-[10px] text-gray-500 leading-relaxed bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                    📌 {customsInfo.customsNote}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
    </div>
  );
}
