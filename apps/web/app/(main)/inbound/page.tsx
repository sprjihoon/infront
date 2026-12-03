"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";

export default function InboundPage() {
  const router = useRouter();
  const [opening, setOpening] = useState<"storage" | "shipping" | null>(null);

  async function openStorage() {
    setOpening("storage");
    try {
      const res = await fetch("/api/storage");
      const json = await res.json();
      const longTerm = (json.storages ?? []).find(
        (s: { storage_mode?: string; status?: string }) =>
          s.storage_mode === "long_term" && s.status !== "CANCELLED",
      );
      if (longTerm?.id) {
        router.push(`/inbound/method?purpose=storage&storage_id=${longTerm.id}`);
      } else {
        router.push("/storage/new?next=method");
      }
    } catch {
      router.push("/storage/new?next=method");
    } finally {
      setOpening(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-[calc(60px+var(--sab,0px))]">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-100 px-4 py-3.5 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => router.back()} className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} className="text-gray-700" />
        </button>
        <div>
          <h1 className="text-base font-bold text-gray-900">접수</h1>
          <p className="text-xs text-gray-400 mt-0.5">배송대행, 묶음배송, 장기보관 중 고릅니다</p>
        </div>
      </div>

      <div className="px-4 py-6 max-w-[600px] mx-auto">
        <div className="space-y-3">
        <button
          type="button"
          disabled={opening !== null}
          onClick={() => router.push("/inbound/method?purpose=shipping")}
          className="w-full bg-white rounded-2xl border border-gray-100 hover:border-gray-300 active:scale-[0.98] transition-all shadow-sm text-left"
        >
          <div className="flex items-center gap-4 px-5 py-5">
            <Image
              src="/icons/shipping-overseas.png"
              alt="배송대행"
              width={88}
              height={88}
              priority
              className="object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-lg font-bold text-gray-900">배송대행</p>
                <ChevronRight size={18} className="text-gray-400 shrink-0" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                받을 사람에게 보내는 물건입니다. 국내와 해외 모두 보낼 수 있습니다. 수거, 직접 발송, 박스 신청으로 접수합니다.
              </p>
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={opening !== null}
          onClick={() => router.push("/inbound/method?purpose=shipping")}
          className="w-full bg-white rounded-2xl border border-gray-100 hover:border-gray-300 active:scale-[0.98] transition-all shadow-sm text-left"
        >
          <div className="flex items-center gap-4 px-5 py-5">
            <Image
              src="/icon-box.png"
              alt="묶음배송"
              width={88}
              height={88}
              className="object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-lg font-bold text-gray-900">묶음배송</p>
                <ChevronRight size={18} className="text-gray-400 shrink-0" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                쇼핑몰 주문을 센터로 모읍니다. 국내와 해외 모두 보낼 수 있습니다. 수거, 직접 발송, 박스 신청으로 접수합니다.
              </p>
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={opening !== null}
          onClick={openStorage}
          className="w-full bg-white rounded-2xl border border-gray-100 hover:border-brand-300 active:scale-[0.98] transition-all shadow-sm text-left disabled:opacity-60"
        >
          <div className="flex items-center gap-4 px-5 py-5">
            <Image
              src="/icon-storage.png"
              alt="보관"
              width={88}
              height={88}
              priority
              className="object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-lg font-bold text-gray-900">장기보관</p>
                <ChevronRight size={18} className="text-gray-400 shrink-0" />
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                맡겨 두는 물건입니다. 한 달 단위로 보관료를 냅니다.
              </p>
            </div>
          </div>
        </button>
        </div>
      </div>
    </div>
  );
}
