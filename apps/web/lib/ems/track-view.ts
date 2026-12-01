export type TrackKind = "ems" | "premium" | "domestic" | "fedex" | "ups" | "other";
export type TrackStage = "received" | "domestic" | "flight" | "local" | "delivered";

export interface RawTrackEvent {
  time: string;
  status: string;
  location: string;
  detail: string;
}

export interface ViewTrackEvent {
  time: string;
  status: string;
  plain: string;
  location: string;
  detail: string;
  stage: TrackStage;
  count: number;
}

export interface TrackStep {
  id: TrackStage;
  label: string;
  state: "done" | "current" | "todo";
}

const EMS_STEPS: { id: TrackStage; label: string }[] = [
  { id: "received", label: "접수" },
  { id: "domestic", label: "국내 이동" },
  { id: "flight", label: "항공 출발" },
  { id: "local", label: "현지 도착" },
  { id: "delivered", label: "배달완료" },
];

const DOMESTIC_STEPS: { id: TrackStage; label: string }[] = [
  { id: "received", label: "접수" },
  { id: "domestic", label: "발송" },
  { id: "local", label: "도착" },
  { id: "delivered", label: "배달완료" },
];

const RULES: { test: RegExp; stage: TrackStage; plain: string }[] = [
  { test: /배달완료|배송완료|수령완료|수취완료|delivered/i, stage: "delivered", plain: "배달 완료" },
  { test: /수취인부재|폐문부재/, stage: "local", plain: "수취인 부재" },
  { test: /수취거절/, stage: "local", plain: "수취인이 거절" },
  { test: /보관기간경과/, stage: "local", plain: "보관 기간이 지나 돌아감" },
  { test: /미배달/, stage: "local", plain: "배달 못 함" },
  { test: /반송/, stage: "domestic", plain: "발송인에게 돌아감" },
  { test: /항공기출발/, stage: "flight", plain: "비행기 출발" },
  { test: /운송사인계|항공사인계/, stage: "flight", plain: "항공사에 넘김" },
  { test: /항공사인수/, stage: "domestic", plain: "항공사에 넘김" },
  { test: /발송교환국/, stage: "domestic", plain: "국제우편 센터 도착" },
  { test: /발송준비/, stage: "domestic", plain: "보낼 준비" },
  { test: /상대국도착/, stage: "local", plain: "현지 나라 도착" },
  { test: /상대국인계/, stage: "local", plain: "현지 우체국에 넘김" },
  { test: /교환국도착/, stage: "local", plain: "현지 국제우편 센터 도착" },
  { test: /통관/, stage: "local", plain: "통관 중" },
  { test: /운송장출력|운송장발행/, stage: "received", plain: "운송장 발행" },
  { test: /수거준비/, stage: "received", plain: "수거 준비" },
  { test: /배달준비/, stage: "domestic", plain: "배달 준비" },
  { test: /접수/, stage: "received", plain: "우체국이 물품을 받음" },
  { test: /발송/, stage: "domestic", plain: "다음 센터로 이동" },
];

const OFFICES: { test: RegExp; name: string; href: (no: string) => string }[] = [
  { test: /미국|UNITED STATES|U\.S\.A/i, name: "미국 우체국", href: (no) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${no}` },
  { test: /일본|JAPAN/i, name: "일본우편", href: (no) => `https://trackings.post.japanpost.jp/services/srv/search?requestNo1=${no}&locale=ja` },
  { test: /호주|AUSTRALIA/i, name: "호주 우체국", href: (no) => `https://auspost.com.au/mypost/track/#/details/${no}` },
  { test: /캐나다|CANADA/i, name: "캐나다 우체국", href: (no) => `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor=${no}` },
  { test: /영국|UNITED KINGDOM/i, name: "영국 우체국", href: (no) => `https://www.royalmail.com/track-your-item#/tracking-results/${no}` },
  { test: /뉴질랜드|NEW ZEALAND/i, name: "뉴질랜드 우체국", href: (no) => `https://www.nzpost.co.nz/tools/tracking?trackid=${no}` },
  { test: /독일|GERMANY/i, name: "독일 우체국", href: () => "https://www.deutschepost.de/sendung/simpleQuery.html" },
  { test: /싱가포르|SINGAPORE/i, name: "싱가포르 우체국", href: () => "https://www.singpost.com/track-items" },
];

export function normalizeTrackingNo(raw: string): string {
  return raw.replace(/[\s-]/g, "").toUpperCase();
}

export function trackingKind(no: string): TrackKind {
  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(no)) return no.startsWith("UP") ? "premium" : "ems";
  if (/^\d{13}$/.test(no)) return "domestic";
  if (/^\d{12}$/.test(no)) return "fedex";
  if (/^1Z[A-Z0-9]+$/.test(no)) return "ups";
  return "other";
}

export function kindHint(kind: TrackKind): string {
  if (kind === "premium") return "EMS 프리미엄은 해외 구간이 FedEx 번호로 이어질 수 있습니다.";
  if (kind === "fedex") return "숫자 12자리는 FedEx 번호입니다. FedEx에서 확인합니다.";
  if (kind === "ups") return "1Z로 시작하면 UPS 번호입니다. UPS에서 확인합니다.";
  if (kind === "domestic") return "숫자 13자리는 국내 등기입니다.";
  if (kind === "other") return "EMS는 영문 2자리, 숫자 9자리, 영문 2자리입니다. 국내 등기는 숫자 13자리입니다.";
  return "";
}

export function formatTrackTime(time: string): string {
  const digits = time.replace(/\D/g, "");
  if (digits.length >= 12) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6, 8)} ${digits.slice(8, 10)}:${digits.slice(10, 12)}`;
  }
  if (digits.length === 8) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6, 8)}`;
  }
  return time;
}

export function explainStatus(status: string, detail: string, kind: TrackKind): { stage: TrackStage; plain: string } {
  const compact = `${status} ${detail}`.replace(/\s+/g, "");
  const rule = RULES.find((item) => item.test.test(compact));
  if (rule) return { stage: rule.stage, plain: rule.plain };
  if (/도착/.test(compact)) {
    return kind === "domestic"
      ? { stage: "local", plain: "도착" }
      : { stage: "domestic", plain: "중간 센터 도착" };
  }
  return { stage: "domestic", plain: status.trim() || "상태" };
}

function timeKey(time: string): number {
  const digits = time.replace(/\D/g, "");
  if (digits.length < 8) return 0;
  return Number(digits.slice(0, 14).padEnd(14, "0"));
}

function dayKey(time: string): string {
  const digits = time.replace(/\D/g, "");
  return digits.length >= 8 ? digits.slice(0, 8) : time;
}

export function buildTrackView(kind: TrackKind, events: RawTrackEvent[], number = ""): {
  events: ViewTrackEvent[];
  steps: TrackStep[];
  latest: ViewTrackEvent | null;
  localOffice: { name: string; href: string } | null;
} {
  const stepDefs = kind === "domestic" ? DOMESTIC_STEPS : EMS_STEPS;
  const sorted = [...events].sort((a, b) => timeKey(a.time) - timeKey(b.time));
  const collapsed: ViewTrackEvent[] = [];
  for (const event of sorted) {
    const explained = explainStatus(event.status, event.detail, kind);
    const view: ViewTrackEvent = {
      time: formatTrackTime(event.time),
      status: event.status,
      plain: explained.plain,
      location: event.location,
      detail: event.detail,
      stage: explained.stage,
      count: 1,
    };
    const prev = collapsed[collapsed.length - 1];
    if (
      prev &&
      dayKey(prev.time) === dayKey(view.time) &&
      prev.plain === view.plain &&
      prev.location === view.location
    ) {
      prev.count += 1;
      prev.time = view.time;
      continue;
    }
    collapsed.push(view);
  }

  const max = collapsed.reduce((best, event) => {
    const index = stepDefs.findIndex((step) => step.id === event.stage);
    return index > best ? index : best;
  }, -1);
  const steps: TrackStep[] = stepDefs.map((step, index) => ({
    ...step,
    state: max < 0 ? "todo" : index < max ? "done" : index === max ? "current" : "todo",
  }));

  return {
    events: collapsed,
    steps,
    latest: collapsed[collapsed.length - 1] ?? null,
    localOffice: findLocalOffice(collapsed, number),
  };
}

function findLocalOffice(events: ViewTrackEvent[], number: string): { name: string; href: string } | null {
  const no = encodeURIComponent(number);
  for (let i = events.length - 1; i >= 0; i -= 1) {
    const place = `${events[i].location} ${events[i].detail}`;
    const office = OFFICES.find((item) => item.test.test(place));
    if (office) return { name: office.name, href: office.href(no) };
  }
  return null;
}
