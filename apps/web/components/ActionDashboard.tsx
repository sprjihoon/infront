"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { buildActionCards } from "@/lib/action-dashboard";

async function fetchDashboardData() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { parcels: [], orders: [] };
  }

  const [parcelsRes, ordersRes] = await Promise.all([
    supabase
      .from("parcels")
      .select("id, status, pickup_date, epost_pickup_date, is_shippable"),
    supabase
      .from("orders")
      .select("id, status, total_amount, created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (parcelsRes.error) throw parcelsRes.error;
  if (ordersRes.error) throw ordersRes.error;

  return {
    parcels: parcelsRes.data ?? [],
    orders: ordersRes.data ?? [],
  };
}

export default function ActionDashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["action-dashboard"],
    queryFn: fetchDashboardData,
    staleTime: 30_000,
  });

  if (isError) {
    return <p className="text-sm text-gray-500">진행현황을 불러오지 못했습니다.</p>;
  }

  if (isLoading || !data) {
    return null;
  }

  const cards = buildActionCards(data.parcels, data.orders);
  if (cards.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/inbound"
          className="flex items-center justify-center rounded-2xl bg-brand-600 py-4 text-sm font-bold text-white active:scale-[0.98] transition-transform"
        >
          접수
        </Link>
        <Link
          href="/shipping"
          className="flex items-center justify-center rounded-2xl bg-white py-4 text-sm font-bold text-gray-900 shadow-sm active:scale-[0.98] transition-transform"
        >
          출고
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <h2 className="text-sm font-bold text-gray-700 tracking-tight">진행현황</h2>
      {cards.map((card) => (
        <div
          key={card.id}
          className={`rounded-2xl p-4 ${
            card.highlight ? "bg-red-50" : "bg-white shadow-sm"
          }`}
        >
          <p className="text-sm font-medium text-gray-800 leading-snug">
            {card.emoji && <span className="mr-1">{card.emoji}</span>}
            {card.message}
          </p>
          {card.button && (
            <Link
              href={card.button.href}
              className={`mt-3 flex w-full items-center justify-center rounded-xl py-2.5 text-sm font-semibold active:scale-[0.98] transition-transform ${
                card.highlight
                  ? "bg-red-500 text-white"
                  : "bg-brand-600 text-white"
              }`}
            >
              {card.button.label}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
