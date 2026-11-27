"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { COUNTRIES } from "@/components/ui/OverseasAddressPicker";
import { parseSendService, sendServiceName } from "@/lib/send-intent";

const ADDRESS = "대구광역시 동구 동촌로 1 (동대구우체국 소포실) 인프론트";
const ZIP = "41068";

function BundleInner() {
  const params = useSearchParams();
  const offer = parseSendService(params.get("offer"));
  const country = (params.get("country") ?? "").toUpperCase();
  const countryName = COUNTRIES.find((c) => c.code === country)?.name ?? "";
  const [copied, setCopied] = useState(false);
  const text = `[${ZIP}] ${ADDRESS}`;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-5 pb-24 space-y-4">
      <h1 className="text-lg font-bold text-gray-900">묶음배송</h1>
      <p className="text-sm text-gray-600 leading-relaxed">
        {countryName} {offer ? sendServiceName(offer) : "해외 발송"}. 쇼핑몰 배송지를 아래 센터로 적고, 상세주소에 본인 이름을 넣습니다. 입고되면 수량과 상태를 안내합니다. 부피 축소와 전체 테이핑은 운임에 포함됩니다.
      </p>
      <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2">
        <p className="text-xs font-semibold text-gray-500">센터 주소</p>
        <p className="text-sm font-bold text-gray-900">{ZIP}</p>
        <p className="text-sm text-gray-800">{ADDRESS}</p>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(text);
            setCopied(true);
          }}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white"
        >
          {copied ? "복사됨" : "주소 복사"}
        </button>
      </div>
      <ol className="space-y-2 text-sm text-gray-700">
        <li>1. 쇼핑몰에서 위 주소로 주문합니다.</li>
        <li>2. 운송장이 나오면 직접 발송으로 등록합니다.</li>
        <li>3. 모두 도착하면 출고 신청에서 한 박스로 보냅니다.</li>
      </ol>
      <Link href="/register-parcel?purpose=shipping" className="block rounded-2xl bg-white py-3 text-center text-sm font-bold text-gray-900 shadow-sm">
        운송장 등록
      </Link>
    </div>
  );
}

export default function BundlePage() {
  return (
    <Suspense>
      <BundleInner />
    </Suspense>
  );
}
