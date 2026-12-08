export const HOME_HERO_KEY = "home_hero";

export const HERO_TONES = ["amber", "ink", "white"] as const;
export type HeroTone = (typeof HERO_TONES)[number];

export interface HeroSlide {
  title: string;
  body: string;
  cta: string;
  href: string;
  tone: HeroTone;
  imageUrl: string;
}

export const DEFAULT_HERO: HeroSlide[] = [
  {
    title: "오늘 23:59까지 신청하면 다음 영업일 방문수거",
    body: "무료입니다. 주말과 공휴일은 방문하지 않습니다.",
    cta: "신청서 작성하기",
    href: "/inbound",
    tone: "amber",
    imageUrl: "",
  },
  {
    title: "가진 박스도, 쇼핑몰 주문도 같은 접수",
    body: "먼저 스토리지에 넣습니다. 묶음과 단독은 출고할 때 고릅니다.",
    cta: "신청하기",
    href: "/inbound",
    tone: "ink",
    imageUrl: "",
  },
  {
    title: "EMS 요금 10%",
    body: "호주·뉴질랜드 포함. 그 외 아시아는 제외합니다.",
    cta: "요금 계산",
    href: "/shipping-calc",
    tone: "white",
    imageUrl: "",
  },
];

/** 예전에 저장된 기본 문구. 내일 픽업과 방문 픽업은 다음 영업일 방문수거로 바꾼다. */
const STALE_HERO: Array<{ title: string; body: string } | undefined> = [
  {
    title: "오늘 저녁 11:59까지 신청하면 내일 무료 픽업",
    body: "우체국이 방문합니다. 주말과 공휴일은 픽업하지 않습니다.",
  },
  {
    title: "가진 박스는 픽업, 쇼핑몰 주문은 센터로",
    body: "배송대행은 방문 픽업, 묶음배송은 센터 입고 후 합포장합니다.",
  },
];

const HREF = /^\/(?!\/)[A-Za-z0-9/?=&%._~+-]*$/;
const IMAGE = /^https:\/\/[^\s"'()<>\\]+$/;

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function slidesOf(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object" && Array.isArray((raw as { slides?: unknown }).slides)) {
    return (raw as { slides: unknown[] }).slides;
  }
  return [];
}

export function normalizeHeroSlides(raw: unknown): HeroSlide[] {
  const list = slidesOf(raw);
  return DEFAULT_HERO.map((fallback, index) => {
    const item = list[index] && typeof list[index] === "object"
      ? (list[index] as Record<string, unknown>)
      : {};
    const href = clip(item.href, 200);
    const imageUrl = clip(item.imageUrl, 500);
    const tone = HERO_TONES.find((tone) => tone === item.tone) ?? fallback.tone;
    const title = clip(item.title, 80);
    const body = clip(item.body, 140);
    const stale = STALE_HERO[index];
    const replaced = stale != null && title === stale.title && body === stale.body;
    return {
      title: !title || replaced ? fallback.title : title,
      body: !body || replaced ? fallback.body : body,
      cta: clip(item.cta, 24) || fallback.cta,
      href: HREF.test(href) ? href : fallback.href,
      tone,
      imageUrl: IMAGE.test(imageUrl) ? imageUrl : "",
    };
  });
}
