"use client";

import { useEffect, useState } from "react";

export function OutboundBill({
  parcelIds,
  workFee,
  shippingFee,
}: {
  parcelIds: string[];
  workFee: number;
  shippingFee: number | null;
}) {
  const [storageFee, setStorageFee] = useState(0);
  const [memo, setMemo] = useState("");
  const key = parcelIds.join(",");

  useEffect(() => {
    if (!key) {
      setStorageFee(0);
      setMemo("");
      return;
    }
    let cancelled = false;
    fetch("/api/outbound/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parcel_ids: key.split(",") }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setStorageFee(Number(json.amount) || 0);
        setMemo(typeof json.memo === "string" ? json.memo : "");
      })
      .catch(() => {
        if (!cancelled) setStorageFee(0);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const knownShipping = shippingFee != null;
  const total = storageFee + workFee + (shippingFee ?? 0);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm space-y-1.5">
      <p className="text-sm font-bold text-gray-900">이번 출고</p>
      <Line label="보관료" value={`${storageFee.toLocaleString()}원`} hint={memo} />
      <Line label="작업비" value={`${workFee.toLocaleString()}원`} />
      <Line
        label="배송비"
        value={knownShipping ? `${shippingFee.toLocaleString()}원` : "견적 확정 후"}
      />
      <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-100">
        <span>합계</span>
        <span>{knownShipping ? `${total.toLocaleString()}원` : "배송비 확정 후"}</span>
      </div>
    </div>
  );
}

function Line({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      {hint ? <p className="text-[11px] text-gray-400 mt-0.5">{hint}</p> : null}
    </div>
  );
}
