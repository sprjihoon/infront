"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ActionDashboard from "@/components/ActionDashboard";
import HeroBanner from "@/components/home/HeroBanner";

interface UserInfo {
  name: string;
}

export default function HomeClient() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        setIsLoggedIn(false);
        return;
      }

      setIsLoggedIn(true);
      supabase
        .from("customers")
        .select("name")
        .eq("id", user.id)
        .maybeSingle()
        .then(({ data }) => setUserInfo(data));

      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false)
        .then(({ count }) => setUnreadNotifications(count ?? 0));
    });
  }, []);

  return (
    <div className="px-4 py-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">인프론트</h1>
          <p className="text-sm text-gray-500 mt-1">
            {isLoggedIn && userInfo?.name ? userInfo.name : "수거하고, 보관하고, 출고합니다."}
          </p>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {isLoggedIn ? (
            <Link href="/notifications" className="relative p-2" aria-label="알림">
              <Bell size={22} className="text-gray-700" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-brand-600 text-white text-[10px] font-medium tabular-nums rounded-full flex items-center justify-center">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-brand-600 px-3 py-1.5 rounded-lg active:scale-95 transition-transform"
            >
              로그인
            </Link>
          )}
        </div>
      </div>

      <HeroBanner />

      {isLoggedIn && <ActionDashboard />}

      <section className="space-y-2">
        <p className="text-sm font-bold text-gray-900">모두 무료</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            ["전국 무료 픽업", "23:59까지 신청하면 다음 영업일 우체국 방문"],
            ["부피 축소와 테이핑", "빈 공간을 줄이고 전체를 테이핑합니다"],
            ["카드 수수료", "국내·해외 카드와 간편결제 수수료 없음"],
            ["EMS 10%", "호주·뉴질랜드 포함. 그 외 아시아는 제외"],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl bg-white px-3 py-3 shadow-sm">
              <p className="text-sm font-bold text-gray-900">{title}</p>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/inbound/method?purpose=shipping" className="rounded-2xl bg-white px-3 py-3 shadow-sm">
          <p className="text-sm font-bold text-gray-900">배송대행</p>
          <p className="text-xs text-gray-500 mt-1">가진 박스를 무료 픽업</p>
        </Link>
        <Link href="/inbound/method?purpose=shipping" className="rounded-2xl bg-white px-3 py-3 shadow-sm">
          <p className="text-sm font-bold text-gray-900">묶음배송</p>
          <p className="text-xs text-gray-500 mt-1">쇼핑몰 주문을 센터로</p>
        </Link>
        <Link href="/shipping-calc" className="rounded-2xl bg-white px-3 py-3 shadow-sm">
          <p className="text-sm font-bold text-gray-900">요금 계산</p>
          <p className="text-xs text-gray-500 mt-1">나라와 무게</p>
        </Link>
        <Link href="/track" className="rounded-2xl bg-white px-3 py-3 shadow-sm">
          <p className="text-sm font-bold text-gray-900">배송조회</p>
          <p className="text-xs text-gray-500 mt-1">운송장 번호</p>
        </Link>
      </div>

      <div className="space-y-3 px-1">
        <div className="flex justify-between text-xs font-semibold text-gray-500">
          <Link href="/process">절차 · 금지 품목</Link>
          <Link href="/storage">보관</Link>
        </div>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs font-semibold text-gray-500">
          <Link href="/notices">공지사항</Link>
          <Link href="/terms">이용약관</Link>
          <Link href="/privacy">개인정보처리방침</Link>
          <Link href="/support">고객센터</Link>
        </div>
      </div>
    </div>
  );
}
