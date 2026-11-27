export const SEND_SERVICES = [
  {
    code: "EXPRESS",
    name: "특송",
    days: "3–5영업일",
    desc: "가장 빠른 발송. 충전식 제품 가능. 수취인이 세금.",
    book: "EMS_PREMIUM",
    countries: null,
  },
  {
    code: "EMS_PREMIUM",
    name: "우체국 EMS 프리미엄",
    days: "4–7영업일",
    desc: "우체국 접수 후 FedEx. 식품은 보내지 않습니다.",
    book: "EMS_PREMIUM",
    countries: null,
  },
  {
    code: "EMS",
    name: "우체국 EMS",
    days: "5–10영업일",
    desc: "무료 우체국 픽업. 배터리·건전지 불가. 아시아 일부 제외 10% 할인.",
    book: "EMS",
    countries: null,
  },
  {
    code: "EXPRESS_PLUS",
    name: "특송 Plus+",
    days: "약 7영업일",
    desc: "식품 통관이 수월한 발송. 미국·캐나다.",
    book: "EMS_PREMIUM",
    countries: ["US", "CA"],
  },
  {
    code: "TAX_FREE",
    name: "택스프리",
    days: "7–14영업일",
    desc: "현지 세금까지 운임에 포함. 미국·중국·베트남.",
    book: "EMS",
    countries: ["US", "CN", "VN"],
  },
  {
    code: "KPACKET",
    name: "K-Packet",
    days: "7–15영업일",
    desc: "2kg 이하 소형.",
    book: "KPACKET",
    countries: null,
  },
] as const;

export type SendServiceCode = (typeof SEND_SERVICES)[number]["code"];
export type BookServiceCode = "EMS" | "EMS_PREMIUM" | "KPACKET";

export function offersForCountry(country: string): Array<(typeof SEND_SERVICES)[number]> {
  const code = country.toUpperCase();
  return SEND_SERVICES.filter((row) => !row.countries || (row.countries as readonly string[]).includes(code));
}

export function parseSendService(raw: string | null): SendServiceCode | null {
  if (raw === "EXPRESS" || raw === "EXPRESS_PLUS" || raw === "TAX_FREE") return raw;
  if (raw === "EMS" || raw === "EMS_PREMIUM" || raw === "KPACKET") return raw;
  if (raw === "ems-parcel" || raw === "ems-doc") return "EMS";
  if (raw === "ems-premium") return "EMS_PREMIUM";
  if (raw === "k-packet") return "KPACKET";
  return null;
}

export function bookService(code: SendServiceCode): BookServiceCode {
  return SEND_SERVICES.find((row) => row.code === code)?.book ?? "EMS";
}

export function sendServiceName(code: SendServiceCode): string {
  return SEND_SERVICES.find((s) => s.code === code)?.name ?? code;
}

export function sendIntentQuery(input: {
  service: SendServiceCode;
  country: string;
  item: string;
  mode?: "agency" | "bundle";
}): string {
  const q = new URLSearchParams({
    purpose: "shipping",
    service: bookService(input.service),
    offer: input.service,
    country: input.country.toUpperCase(),
  });
  if (input.mode) q.set("mode", input.mode);
  const item = input.item.trim().slice(0, 80);
  if (item) q.set("item", item);
  return q.toString();
}

export function sendIntentNote(serviceName: string, countryName: string, item: string): string {
  return ["해외 보내기", serviceName, countryName, item.trim()].filter(Boolean).join(" · ");
}
