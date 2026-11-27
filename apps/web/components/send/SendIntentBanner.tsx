"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { COUNTRIES } from "@/components/ui/OverseasAddressPicker";
import { parseSendService, sendIntentNote, sendServiceName } from "@/lib/send-intent";

type Item = { product_name?: string; name_en: string };

export function readSendIntent(params: { get(name: string): string | null }) {
  const service = parseSendService(params.get("offer") ?? params.get("service"));
  const countryCode = (params.get("country") ?? "").toUpperCase();
  const item = (params.get("item") ?? "").trim().slice(0, 80);
  if (!service && !item) return null;
  const countryName = COUNTRIES.find((c) => c.code === countryCode)?.name ?? "";
  const serviceLabel = service ? sendServiceName(service) : "";
  return {
    service,
    countryName,
    item,
    note: sendIntentNote(serviceLabel, countryName, item),
    label: [serviceLabel, countryName, item].filter(Boolean).join(" · "),
  };
}

export function useSendIntentPrefill<T extends Item>(
  setNotes: (value: string | ((prev: string) => string)) => void,
  setItems: (value: T[] | ((prev: T[]) => T[])) => void,
) {
  const params = useSearchParams();
  const applied = useRef(false);

  useEffect(() => {
    if (applied.current) return;
    const intent = readSendIntent(params);
    if (!intent) return;
    applied.current = true;
    setNotes((prev) => (prev.trim() ? prev : intent.note));
    if (!intent.item) return;
    setItems((prev) => {
      const first = prev[0];
      if (!first) return prev;
      if ((first.product_name ?? "").trim() || first.name_en.trim()) return prev;
      return [{ ...first, product_name: intent.item }, ...prev.slice(1)];
    });
  }, [params, setItems, setNotes]);
}

export default function SendIntentBanner() {
  const params = useSearchParams();
  const intent = readSendIntent(params);
  if (!intent?.label) return null;
  return (
    <div className="mx-4 mt-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
      {intent.label}
    </div>
  );
}
