export const TRACK_GUIDE_KEY = "track_guide";

export interface GuideCard {
  title: string;
  badge: string;
  body: string;
}

export interface GuideGroup {
  title: string;
  subtitle: string;
  cards: GuideCard[];
}

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideTab {
  label: string;
  groups: GuideGroup[];
  table: GuideTable | null;
  note: string;
}

export interface GuideSection {
  title: string;
  intro: string;
  tabs: GuideTab[];
}

export interface TrackGuide {
  sections: GuideSection[];
}

const card = (title: string, body: string, badge = ""): GuideCard => ({ title, badge, body });
const group = (title: string, subtitle: string, cards: GuideCard[]): GuideGroup => ({ title, subtitle, cards });
const tab = (label: string, groups: GuideGroup[], note = "", table: GuideTable | null = null): GuideTab => ({
  label,
  groups,
  table,
  note,
});

export const DEFAULT_TRACK_GUIDE: TrackGuide = {
  sections: [
    {
      title: "EMS 조회 결과(상태 문구) 읽는 법",
      intro: "조회 결과에서 본 문구나 항목을 여기서 찾아보세요. 문구는 우체국 표기 그대로이고, 배송 이력에는 쉬운 말로 바꿔 보입니다.",
      tabs: [
        tab("상태 문구", [
          group("접수", "우체국이 물품을 받음", [
            card("접수", "우체국이 물품을 받았습니다. 이때부터 운송장 번호가 조회됩니다."),
          ]),
          group("국내 이동", "물류센터 · 발송교환국", [
            card("발송", "그 우체국을 떠나 다음 물류센터로 갑니다."),
            card("도착", "중간 물류센터에 들어왔습니다.", "여러 번"),
            card("항공사 인수", "인천에서 찍히지만 아직 한국 안입니다. 화면에는 항공사에 넘김으로 보입니다."),
            card("발송교환국에 도착", "한국에서 거치는 마지막 센터입니다. 화면에는 국제우편 센터 도착으로 보입니다."),
            card("발송준비", "비행기에 실을 준비를 마쳤습니다. 화면에는 보낼 준비로 보입니다."),
          ]),
          group("항공", "항공사 인계 · 비행기 출발", [
            card("운송사 인계", "항공사에 실제로 넘겼습니다. 여기부터 항공 구간이고, 화면에는 항공사에 넘김으로 보입니다."),
            card("항공기 출발(예정, 한국시간)", "비행기가 떴습니다. 이 줄만 한국 시간이라고 적혀 있습니다."),
          ]),
          group("도착국", "받는 나라 도착 · 통관", [
            card("상대국 도착", "도착한 나라의 공항에 내렸습니다. 화면에는 현지 나라 도착으로 보입니다."),
            card("상대국 인계", "그 나라 우체국에 넘겼습니다. 이 뒤로는 그 나라 우체국이 알려 주는 기록입니다. 화면에는 현지 우체국에 넘김으로 보입니다."),
            card("교환국 도착", "그 나라에서 해외 우편을 받는 센터입니다. 통관도 여기서 합니다. 화면에는 현지 국제우편 센터 도착으로 보입니다."),
          ]),
          group("배달", "배달 시도 · 수령 완료", [
            card("미배달", "배달하러 갔지만 전해주지 못했습니다. 잃어버린 것이 아니고 보통 다시 갑니다. 화면에는 배달 못 함으로 보입니다."),
            card("배달완료", "수취인에게 전해졌습니다.", "완료"),
          ]),
          group("국내 등기", "숫자 13자리 번호", [
            card("운송장출력", "접수 준비 단계입니다. 우체국이 물품을 받기 전이라도 번호는 조회됩니다. 화면에는 운송장 발행으로 보입니다."),
            card("수거준비", "우체국 기사님이 물품을 가지러 갈 준비를 마쳤습니다."),
            card("접수", "우체국이 물품을 받았습니다."),
            card("배달준비", "배달 차에 실렸습니다. 보통 그날 안에 도착합니다."),
            card("배달완료", "전해졌습니다. 누가 받았는지도 같이 나옵니다.", "완료"),
            card("미배달 폐문부재", "받을 사람이 없었습니다. 우체국이 맡아 두었다가 다시 갑니다."),
            card("미배달 수취거절", "수취인이 받지 않겠다고 했습니다."),
            card("미배달 기타(보관기간경과)", "맡아 두는 기간이 지나 발송인에게 돌아갑니다."),
            card("반송배달", "발송인에게 되돌아가 전해졌습니다."),
          ]),
        ]),
        tab("진행 단계", [
          group("접수", "우체국이 물품을 받은 첫 기록", [
            card("접수", "이때부터 번호가 조회됩니다."),
          ]),
          group("국내 이동", "한국 안에서 찍힌 마지막 기록", [
            card("국내 이동", "인천에서 찍히는 항공사 인수도 아직 이 칸입니다."),
          ]),
          group("항공 출발", "항공기 출발 기록의 시각", [
            card("항공 출발", "우체국이 한국 시간이라고 밝히는 유일한 줄입니다."),
          ]),
          group("현지 도착", "받는 나라의 첫 기록", [
            card("현지 도착", "상대국 도착, 상대국 인계, 교환국 도착 중 먼저 온 것의 시각이 찍힙니다."),
          ]),
          group("배달완료", "실제로 배달이 끝나야 켜집니다", [
            card("배달완료", "국내 등기는 항공 구간이 없어 접수, 발송, 도착, 배달완료 네 칸입니다. 마지막 기록이 칸 사이에 있으면 그 문구가 현재로 켜집니다.", "완료"),
          ]),
        ]),
        tab("상세 항목", [
          group("조회 결과 항목", "우체국이 함께 보내 주는 값", [
            card("도착국가", "접수 때 함께 오는 나라 이름과 코드입니다. 도착국 구간 제목과 현지 우체국 링크가 이 값으로 정해집니다."),
            card("국제우편 센터", "한국 쪽 발송교환국, 그다음 받는 나라 교환국 순서로 보입니다. 접수 때 정해져 와서 물품이 한국에 있어도 보입니다."),
            card("운송편", "물품을 실은 비행기 편명입니다. 예: KE401. 우체국이 채운 건에만 보입니다."),
            card("배달 못 한 이유", "미배달 이력 아래에 붙는 사유입니다. 수취인 부재면 화면 위 상태가 수취인 부재로 바뀝니다."),
            card("다음 예정", "배달 시도 뒤의 결과와 우체국이 붙인 예정 날짜입니다. 도착국 구간이면 그 나라 날짜입니다."),
            card("위치", "우체국이 이름을 가려서 보내면 화면도 가린 그대로 보여 줍니다. 위치 코드는 나라조차 알아내지 못한 경우에만 붙습니다."),
            card("시각", "마지막 기록 시각입니다. 마지막 이력이 도착국 구간이면 현지 시간이라고 덧붙입니다."),
          ]),
        ]),
        tab("알아두기", [
          group("자주 헷갈리는 기록", "", [
            card("해외 기록이 늦게 떠요", "해외 도착 뒤 기록은 그 나라 우체국이 보내 준 것을 받아 보여 줘서 현지보다 늦습니다. 배달완료 전이면 결과의 현지 우체국 조회로 먼저 확인하세요."),
            card("미배달이면 잃어버린 건가요", "아닙니다. 배달하러 갔는데 전해주지 못했다는 뜻이고 보통 다음 영업일에 다시 갑니다. 화면은 사유를 읽어 수취인 부재 등으로 바꿔 적습니다."),
            card("시간이 어느 나라 기준인가요", "한국 안 기록은 한국 시간, 해외 도착 뒤 기록은 그 나라 시간입니다. 항공기 출발만 우체국이 한국 시간이라고 따로 적습니다."),
            card("같은 기록이 여러 번 와요", "우체국이 같은 내용을 여러 번 보내 오는 경우입니다. 같은 날 같은 내용이면 한 줄로 합치고 몇 번 왔는지 옆에 적습니다."),
            card("며칠째 그대로예요", "먼저 현지 우체국 조회로 확인하고, 그래도 변화가 없으면 행방조사를 청구합니다. EMS는 발송일 다음날부터 4개월 이내입니다."),
            card("EMS 프리미엄은 어디서 보나요", "EMS 프리미엄 해외 구간은 FedEx가 맡을 수 있습니다. FedEx 번호를 받으셨다면 FedEx 배송조회에서 보세요."),
          ]),
        ]),
      ],
    },
    {
      title: "EMS 참고 자료",
      intro: "나라별 규격, 길이·둘레 계산, 배송기간, EMS 안내를 한곳에 모았습니다.",
      tabs: [
        tab("나라별 최대 규격", [], "표에 없는 나라는 우체국 EMS 사이트에서 다시 확인합니다. 수치는 우체국 공개 안내를 옮긴 것이며, 바뀌면 이 화면에서 고칩니다.", {
          headers: ["국가", "최대 중량", "가장 긴 변", "길이+둘레"],
          rows: [
            ["미국 (US)", "30kg", "150cm", "275cm"],
            ["캐나다 (CA)", "30kg", "150cm", "300cm"],
            ["호주 (AU)", "20kg", "105cm", "245cm"],
            ["뉴질랜드 (NZ)", "30kg", "105cm", "200cm"],
            ["영국 (GB)", "30kg", "150cm", "300cm"],
            ["일본 (JP)", "30kg", "150cm", "300cm"],
            ["싱가포르 (SG)", "30kg", "150cm", "300cm"],
            ["홍콩 (HK)", "30kg", "150cm", "300cm"],
            ["독일 (DE)", "30kg", "150cm", "300cm"],
            ["프랑스 (FR)", "30kg", "150cm", "300cm"],
          ],
        }),
        tab("길이·부피 계산", [], "단위는 cm, kg입니다. 6,000은 우체국 EMS 기준입니다. 요금은 실중량과 부피중량 중 큰 값으로 계산하고, 세 조건을 모두 넘지 않아야 접수됩니다.", {
          headers: ["항목", "계산식", "예"],
          rows: [
            ["길이+둘레", "가장 긴 변 + (나머지 두 변의 합 x 2)", "60 x 50 x 50 = 260cm"],
            ["부피중량", "가로 x 세로 x 높이(cm) / 6,000", "40 x 30 x 20 = 4kg"],
            ["청구중량", "실중량과 부피중량 중 큰 값", "실중량 2kg, 부피 4kg이면 4kg"],
          ],
        }),
        tab("우체국 EMS 배송기간", [], "우체국 EMS와 EMS 프리미엄의 예상 소요일은 같습니다. 일수에는 접수일, 주말, 공휴일, 통관 기간이 들어가지 않습니다. 인프론트 출고 기준입니다.", {
          headers: ["목적지", "우체국 EMS", "EMS 프리미엄"],
          rows: [
            ["US 미국", "3~4일", "3~4일"],
            ["JP 일본", "2~3일", "2~3일"],
            ["CN 중국", "3~4일", "3~4일"],
            ["GB 영국", "4~6일", "4~6일"],
            ["AU 호주", "3~4일", "3~4일"],
            ["CA 캐나다", "4~6일", "4~6일"],
            ["HK 홍콩", "2~3일", "2~3일"],
            ["SG 싱가포르", "3~5일", "3~5일"],
          ],
        }),
        tab("EMS란", [
          group("", "", [
            card("나라마다 이름이 다릅니다", "싱가포르는 Speedpost Priority, 인도는 EMS Speed Post, 뉴질랜드는 International Courier라는 이름으로 EMS를 배달합니다. 현지 조회 화면에 EMS라는 말이 없어도 같은 물품입니다."),
            card("구간마다 기록하는 곳이 다릅니다", "한국 안에서는 우리 우체국이, 도착 뒤에는 그 나라 우체국이 기록합니다. 그래서 비행기로 넘어가는 동안에는 기록이 비어 있을 수 있습니다."),
            card("EMS 본부는 개별 조회를 하지 않습니다", "EMS 협동조합과 UPU는 물품 하나하나의 문의를 받지 않고 전화로 조회해 주지도 않습니다. 보낸 우체국이나 도착국 우체국에 문의해야 합니다."),
          ]),
        ], "EMS(국제특급우편)는 한 회사가 아니라 만국우편연합(UPU) 산하 각 나라 우체국이 함께 운영하는 국제 특송 우편입니다. 한국 우정사업본부도 회원입니다."),
      ],
    },
    {
      title: "조회가 안 될 때",
      intro: "결과가 나오지 않거나 며칠째 그대로라면 아래 순서로 원인을 좁혀 보세요.",
      tabs: [
        tab("", [
          group("", "", [
            card("접수 직후", "우체국은 정보가 아직 입력되지 않았거나 처리 중이라고 안내합니다. 부친 직후에는 접수 기록이 올라오기 전일 수 있으니 시간을 두고 다시 조회합니다."),
            card("번호 오타", "영문 O와 숫자 0, 영문 I와 숫자 1을 헷갈리기 쉽습니다. 가운데 9자리는 숫자만, 앞뒤 2자리는 영문만 들어갑니다. 띄어쓰기와 하이픈은 이 화면이 지우고, 소문자는 대문자로 바꿔 조회합니다."),
            card("운송장 번호가 아닌 번호", "쇼핑몰 주문번호나 결제 번호로는 조회되지 않습니다. 영수증이나 배송 라벨의 13자리 번호를 넣습니다."),
            card("접수 후 1년 경과", "우체국 국제우편 배송조회는 접수 후 1년 미만인 우편물만 됩니다."),
            card("국내 등기 번호", "국내 등기는 영문 없이 숫자 13자리입니다. 이 칸에서 같이 조회되지만 EMS 기록이 아니라 국내 배송 기록이 나옵니다."),
            card("해외 도착 뒤 멈춤", "도착국 우체국이 보낸 기록을 받아 보여 주므로 현지보다 늦습니다. 결과의 현지 우체국 조회로 먼저 확인하세요."),
            card("인프론트로 보낸 물품", "신청 내역의 운송장 번호를 그대로 쓰면 오타가 생기지 않습니다."),
          ]),
        ]),
      ],
    },
    {
      title: "자주 묻는 질문",
      intro: "",
      tabs: [
        tab("", [
          group("", "", [
            card("미배달인데 잃어버린 건가요?", "잃어버린 것이 아닙니다. 배달하러 갔는데 전해주지 못했다는 뜻입니다. 보통 다음 영업일에 다시 갑니다."),
            card("현지에서는 받았는데 이 화면에는 없습니다.", "해외에 도착한 뒤의 기록은 그 나라 우체국이 알려 주는 것을 우리 우체국이 받아서 보여 줍니다. 현지에서 배달이 끝나도 이 화면에 올라오기까지 하루 넘게 걸릴 수 있습니다."),
            card("시간은 한국 시간인가요?", "한국 안에서는 한국 시간이고, 해외에 도착한 뒤로는 그 나라 시간입니다. 항공기 출발만 우체국이 한국 시간이라고 따로 적습니다."),
            card("운송장 번호는 어디서 보나요?", "우체국에서 직접 부치셨다면 영수증에 있습니다. 인프론트로 보내셨다면 물품이 나간 뒤 신청 내역의 운송장 번호에서 봅니다."),
            card("EMS로 보낼 수 없는 물품이 있나요?", "충전식 배터리와 건전지 제품은 EMS로 보낼 수 없습니다. 공통으로 못 보내는 물품은 절차 안내의 금지 품목에서 확인합니다."),
            card("국내 택배도 여기서 볼 수 있나요?", "국내 등기는 숫자 13자리, EMS는 영문으로 시작해 영문으로 끝나는 13자리를 넣으면 됩니다."),
            card("같은 내용이 여러 번 나오는데 문제인가요?", "우체국이 같은 내용을 여러 번 보내 오는 경우가 있습니다. 같은 날 같은 내용이면 한 줄로 합칩니다."),
            card("통관 보류로 나오면 어떻게 하나요?", "도착국 세관이 서류나 내용물을 확인하는 중입니다. 미국은 세관 통지가 받는 분 주소로 가고, 중국은 통관·과세 통지가 받는 분 휴대폰으로 가는 경우가 있습니다. 세관신고서를 사실과 다르게 쓰면 반송되거나 압수될 수 있습니다."),
            card("배달완료인데 받지 못했어요.", "가족, 관리실, 이웃이 대신 받았는지 먼저 확인합니다. 그래도 없으면 우체국에 실제 우편물 미수령을 사유로 행방조사를 청구할 수 있습니다. EMS는 접수 후 4개월 안입니다."),
            card("분실되면 배상받을 수 있나요?", "발송일로부터 4개월 안에 행방조사를 먼저 청구한 뒤 손해배상을 청구합니다. 배상 한도와 제외 사유는 우체국 EMS 약관을 따릅니다. 실제 손해액은 세관신고서에 적은 물품 가액이 기준입니다."),
          ]),
        ]),
      ],
    },
    {
      title: "문의처",
      intro: "조회 결과로 답을 찾지 못했다면 물품을 맡고 있는 곳에 문의합니다. 구간마다 문의처가 다릅니다.",
      tabs: [
        tab("", [
          group("", "", [
            card("우체국 우편고객센터 1588-1300", "평일 09:00~18:00, 토요일·공휴일 휴무. 우체국 창구에서 직접 부친 EMS와 행방조사 청구를 문의합니다."),
            card("도착국 우체국", "현지 도착 뒤 배달과 보관은 그 나라 우체국에 문의합니다."),
            card("인프론트 고객센터", "인프론트로 신청한 물품은 고객센터로 문의합니다. 신청 내역의 운송장 번호를 함께 알려 주시면 됩니다."),
          ]),
        ]),
      ],
    },
  ],
};

const MAX_SECTIONS = 16;
const MAX_TABS = 6;
const MAX_GROUPS = 8;
const MAX_CARDS = 12;
const MAX_ROWS = 40;
const MAX_COLS = 4;

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function normalizeCard(raw: unknown): GuideCard | null {
  const item = asRecord(raw);
  const title = clip(item.title, 80);
  const body = clip(item.body, 500);
  if (!title && !body) return null;
  return { title: title || "안내", badge: clip(item.badge, 16), body };
}

function normalizeGroup(raw: unknown): GuideGroup | null {
  const item = asRecord(raw);
  const cards = (Array.isArray(item.cards) ? item.cards : [])
    .slice(0, MAX_CARDS)
    .map(normalizeCard)
    .filter((card): card is GuideCard => card !== null);
  if (cards.length === 0) return null;
  return {
    title: clip(item.title, 80),
    subtitle: clip(item.subtitle, 80),
    cards,
  };
}

function normalizeTable(raw: unknown): GuideTable | null {
  const item = asRecord(raw);
  const headers = (Array.isArray(item.headers) ? item.headers : [])
    .slice(0, MAX_COLS)
    .map((header) => clip(header, 40))
    .filter(Boolean);
  if (headers.length < 2) return null;
  const rows = (Array.isArray(item.rows) ? item.rows : [])
    .slice(0, MAX_ROWS)
    .map((row) => (Array.isArray(row) ? row : []).slice(0, headers.length).map((cell) => clip(cell, 80)))
    .filter((row) => row.some(Boolean))
    .map((row) => Array.from({ length: headers.length }, (_, index) => row[index] ?? ""));
  if (rows.length === 0) return null;
  return { headers, rows };
}

function normalizeTab(raw: unknown): GuideTab | null {
  const item = asRecord(raw);
  const groups = (Array.isArray(item.groups) ? item.groups : [])
    .slice(0, MAX_GROUPS)
    .map(normalizeGroup)
    .filter((group): group is GuideGroup => group !== null);
  const table = normalizeTable(item.table);
  if (groups.length === 0 && !table) return null;
  return {
    label: clip(item.label, 24),
    groups,
    table,
    note: clip(item.note, 400),
  };
}

function normalizeSection(raw: unknown): GuideSection | null {
  const item = asRecord(raw);
  const tabs = (Array.isArray(item.tabs) ? item.tabs : [])
    .slice(0, MAX_TABS)
    .map(normalizeTab)
    .filter((tab): tab is GuideTab => tab !== null);
  const title = clip(item.title, 80);
  if (!title || tabs.length === 0) return null;
  return { title, intro: clip(item.intro, 400), tabs };
}

function sectionsOf(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object" && Array.isArray((raw as { sections?: unknown }).sections)) {
    return (raw as { sections: unknown[] }).sections;
  }
  return [];
}

export function normalizeTrackGuide(raw: unknown): TrackGuide {
  const removed = new Set(["EMS 운송장 번호 형식", "도착국 우체국 조회", "주요국 면세 한도"]);
  const sections = sectionsOf(raw)
    .slice(0, MAX_SECTIONS)
    .map(normalizeSection)
    .filter((section): section is GuideSection => section !== null)
    .filter((section) => !removed.has(section.title));
  if (sections.length === 0) return DEFAULT_TRACK_GUIDE;
  const delivery = DEFAULT_TRACK_GUIDE.sections
    .find((section) => section.title === "EMS 참고 자료")
    ?.tabs.find((item) => item.label === "우체국 EMS 배송기간");
  const updated = sections.map((section) => {
    const oldTabs = section.tabs.some((item) => item.label === "나라별" || item.label === "서비스별");
    return section.title === "우체국 EMS 배송기간" && oldTabs && delivery
      ? { title: section.title, intro: section.intro, tabs: [{ ...delivery, label: "" }] }
      : section;
  });
  const bundled = bundleReference(updated);
  const bottomTitles = ["조회가 안 될 때", "자주 묻는 질문", "문의처"];
  const bottom = bottomTitles
    .map((title) => bundled.find((section) => section.title === title))
    .filter((section): section is GuideSection => section !== undefined);
  const rest = bundled.filter((section) => !bottomTitles.includes(section.title));
  return { sections: [...rest, ...bottom] };
}

const BUNDLE_TITLE = "EMS 참고 자료";
const OLD_BUNDLE_TITLE = "EMS 규격·요금 참고 자료";
const BUNDLE_ORDER = ["나라별 최대 규격", "길이·부피 계산", "우체국 EMS 배송기간", "EMS란"];

function bundleReference(sections: GuideSection[]): GuideSection[] {
  const absorbed = new Set<string>([BUNDLE_TITLE, OLD_BUNDLE_TITLE, ...BUNDLE_ORDER]);
  const sources = sections.filter((section) => absorbed.has(section.title));
  if (sources.length === 0) return sections;
  if (sources.length === 1 && sources[0].title === BUNDLE_TITLE) return sections;
  const byLabel = new Map<string, GuideTab>();
  for (const section of sources) {
    const named = BUNDLE_ORDER.includes(section.title);
    for (const item of section.tabs) {
      const label = named ? section.title : (item.label || section.title);
      if (!byLabel.has(label)) byLabel.set(label, { ...item, label });
    }
  }
  const tabs = [
    ...BUNDLE_ORDER.map((label) => byLabel.get(label)).filter((item): item is GuideTab => item !== undefined),
    ...[...byLabel.values()].filter((item) => !BUNDLE_ORDER.includes(item.label)),
  ];
  if (tabs.length === 0) return sections.filter((section) => !absorbed.has(section.title));
  const bundled: GuideSection = {
    title: BUNDLE_TITLE,
    intro: "나라별 규격, 길이·둘레 계산, 배송기간, EMS 안내를 한곳에 모았습니다.",
    tabs,
  };
  const rest = sections.filter((section) => !absorbed.has(section.title));
  const insertAt = sections.findIndex((section) => absorbed.has(section.title));
  const before = sections.slice(0, insertAt).filter((section) => !absorbed.has(section.title)).length;
  rest.splice(before, 0, bundled);
  return rest;
}
