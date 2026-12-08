import Link from "next/link";

const STEPS = [
  { n: "1", title: "신청", body: "EMS, EMS 프리미엄, K-Packet 중 하나와 나라, 내용물을 적습니다." },
  { n: "2", title: "입고", body: "방문수거 또는 센터로 직접 발송합니다. 박스 수만큼 운송장이 나옵니다. 수거비는 없습니다." },
  { n: "3", title: "실측", body: "센터에서 무게와 크기를 잽니다. 실중량과 부피중량 중 큰 값을 씁니다." },
  { n: "4", title: "결제", body: "보관료, 작업비, 배송비를 한 장으로 낸 뒤에 보냅니다." },
  { n: "5", title: "선적", body: "결제 다음 영업일에 발송하고 국제 운송장을 올립니다." },
  { n: "6", title: "도착", body: "목적국 세관을 지난 뒤 수취인에게 배달됩니다." },
];

const BANNED = [
  "리튬배터리 단품",
  "인화성·폭발성 물질, 스프레이",
  "마약류, 총기·탄약",
  "현금, 수표, 상품권",
  "살아 있는 동식물",
  "위조품",
  "목적국에서 반입을 막는 물품",
];

export default function ProcessPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-100 px-4 py-4">
        <h1 className="text-base font-bold text-gray-900">보내는 절차</h1>
        <p className="text-xs text-gray-400 mt-0.5">국내와 해외 모두 보낼 수 있습니다. 아래는 해외 발송 절차입니다.</p>
      </div>

      <div className="px-4 py-4 space-y-3">
        {STEPS.map((step) => (
          <div key={step.n} className="bg-white rounded-2xl px-4 py-3 shadow-sm flex gap-3">
            <span className="text-sm font-bold text-brand-600 w-5 shrink-0">{step.n}</span>
            <div>
              <p className="text-sm font-bold text-gray-900">{step.title}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{step.body}</p>
            </div>
          </div>
        ))}

        <section className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-sm font-bold text-gray-900">보내지 않는 물건</p>
          <ul className="mt-2 space-y-1">
            {BANNED.map((item) => (
              <li key={item} className="text-xs text-gray-600">· {item}</li>
            ))}
          </ul>
          <p className="text-xs text-gray-400 mt-3 leading-relaxed">
            식품과 기기에 들어 있는 배터리는 나라마다 다릅니다. 계산기에서 목적국 통관 정보를 확인하세요.
            방문 희망일은 평일만 고르며, 실제 수거는 우체국 집배 일정에 따릅니다.
          </p>
        </section>

        <div className="grid grid-cols-2 gap-2">
          <Link href="/send" className="rounded-2xl bg-brand-600 py-3 text-center text-sm font-bold text-white">
            해외로 보내기
          </Link>
          <Link href="/shipping-calc" className="rounded-2xl bg-white py-3 text-center text-sm font-bold text-gray-900 shadow-sm">
            요금 계산
          </Link>
        </div>
        <Link href="/guide" className="block text-center text-xs font-semibold text-brand-600">
          자세한 이용 가이드
        </Link>
      </div>
    </div>
  );
}
