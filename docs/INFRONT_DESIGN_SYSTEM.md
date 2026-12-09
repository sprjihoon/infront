# INFRONT 디자인 시스템 제안

작성: 2026-12-08 KST. 토큰을 코드에 넣지 않는다. 기준은 `apps/web/app/globals.css`와 지금 고객 화면의 Tailwind 클래스다. 화면 적용 후의 모습은 로컬 프리뷰를 하지 않아 미확인이다.

## 브랜드

Primary `#de2910`. 토큰 `--color-brand-600`. 50–900 램프가 이미 있다. 네이비나 블루를 주로 쓰지 않는다.

빨강은 주요 버튼, 활성 탭, 알림 배지에 쓴다. 본문, 카드 배경, 섹션 전체를 빨강으로 칠하지 않는다.

보조:

- 배경 `#ffffff` (`--background`)
- 본문 `#171717` (`--foreground`)
- 보조 글자: 지금 화면의 `text-gray-500`, 테두리 `border-gray-100`
- 차콜은 제목에 `text-gray-900`

상태 배지는 지금 `parcel-display.ts`가 indigo(입고중), green(출고 가능), orange(보류), brand(출고 신청 중)를 쓴다. 다음 구현에서 색 이름을 브랜드 램프 안으로 모을 수 있으나, 의미(진행, 가능, 보류, 예약)는 유지한다. 홈 결제 카드만 `bg-red-50`이라 브랜드 50과 어긋난다 (`ActionDashboard.tsx`). 구현 때 `brand-50`으로 맞출 후보다.

## 글자

Pretendard. `apps/web/app/layout.tsx`가 `next/font/local`로 400/500/600/700 subset을 `--font-pretendard`에 둔다. `globals.css` body는 줄간격 1.6, 자간 0, `word-break: keep-all`.

크기 제안. 지금 화면을 크게 흔들지 않는 범위다.

| 역할 | 크기 | 굵기 |
| --- | --- | --- |
| 화면 제목 | text-base, PC에서 text-xl | bold |
| 섹션 | text-sm | bold |
| 본문 | text-sm | 400 |
| 보조 | text-xs | 500 |
| 운송장·금액 | tabular-nums | medium |

영문 소제목을 섹션마다 반복하지 않는다. 한국어가 본문이다.

## 간격, 모서리, 그림자

고객 화면은 `px-4`, 섹션 `space-y-3`~`space-y-5`, 카드 `rounded-2xl`, `shadow-sm`이 많다.

제안:

- 화면 좌우 16px, 섹션 사이 20px, 카드 안 16px
- 모서리는 입력·버튼 8px(`rounded-lg`), 카드 12px. 지금 `rounded-2xl`(16px)를 한 번에 줄이지 않고, 새 공통 컴포넌트부터 12px
- 그림자는 테두리 `border-gray-100`만으로 충분한 곳에 그림자를 겹치지 않는다
- 그라데이션, 이모지를 장식으로 추가하지 않는다. 진행현황 카드의 이모지(`action-dashboard.ts`)는 구현 단계에서 배지로 바꿀 후보

## 컴포넌트

기존을 복제하지 않고 손본다.

| 요소 | 지금 | 제안 |
| --- | --- | --- |
| 주요 버튼 | `bg-brand-600`, `rounded-2xl`, `py-4`, 흰 글자 | 높이 최소 44px, `rounded-lg`, 비활성 opacity 유지 |
| 보조 버튼 | 흰 배경, `shadow-sm` | 테두리만 |
| 입력 | `rounded-xl border-gray-200 px-3 py-3` (`send/page.tsx`) | 높이 44px, 오류는 필드 아래 `text-sm` |
| 선택 카드 | 흰 카드 + chevron. `inbound`, `shipping` | 카드 유지. 호버 테두리만 brand. `transition-all`, `active:scale`는 다음 구현에서 줄인다 |
| 하단 탭 | `BottomTabBar.tsx` | 라벨 홈/접수/보관/출고/마이. 활성 `text-brand-600`. 하단 safe area `var(--sab)` 유지 |
| PC 내비 | 없음. 본문 `max-w-[600px]` | 같은 5링크. 새로 이름을 짓지 않음 |
| 상품/소포 카드 | `StorageClient.tsx` 사진 또는 빈 칸 | 사진, 이름, 배지, 무게. 사진 없으면 플레이스홀더. 목업 URL을 시안에 쓰지 않음 |
| 배송 카드 | 국내/해외 큰 카드 `shipping/page.tsx` | 구조 유지. 파랑·인디고 테두리 호버는 브랜드 또는 뉴트럴로 |
| 주소 카드 | `/addresses` | 다음 구현에서 재사용. 이번엔 손대지 않음 |
| 결제 카드 | 주문 상세 토스 버튼, 보관 이니시스 폼 | 새 카드 컴포넌트를 만들지 않음. 알리·위챗 카드도 만들지 않음 |
| 빈 상태 | 보관·진행현황에 문구와 버튼 | 버튼은 접수 또는 출고만 |
| 로딩 | 진행현황은 `null`이라 빈 화면 | 스켈레톤은 다음 구현 후보. 이번엔 미적용 |
| 오류 | "진행현황을 불러오지 못했습니다." | 한 줄, 브랜드 빨강 배너로 키우지 않음 |
| 다이얼로그, 바텀시트 | 주소 iframe 모달 `AddressSearchButton.tsx` | 결제·접수에 새 시트를 추가하지 않음 |

체크박스, 라디오, 토스트는 공통 파일이 흩어져 있다. PHASE 2에서 한곳으로 모으기 전에 기존 폼 동작을 깨지 않는지 본다. 이번 문서는 위치만 정한다.

## 모션

CSS만. `prefers-reduced-motion: reduce`이면 transform을 끈다. 스크롤을 잠그지 않는다. 첫 화면 제목과 CTA는 애니메이션 없이 그린다. 고객 입력, 결제 폼에는 장면을 넣지 않는다.

GSAP, ScrollTrigger, Canvas, WebGL은 이번 계획의 구현 항목이 아니다. `apps/web/package.json`에 해당 의존성이 없다.

영상·큰 이미지는 뷰포트 밖에서 늦춘다. 고객 앱에 Stream 플레이어가 없으므로 홈에 입고 영상을 자동재생하지 않는다.

## 접근

- 본문과 배경 대비는 `#171717` / `#ffffff`를 유지
- 브랜드 빨강 위 글자는 흰색
- `text-gray-400`는 장식에만. 입력 라벨과 오류에는 쓰지 않는다
- 포커스 링은 브랜드 600 2px. 지금 많은 버튼이 포커스 스타일이 없다. 다음 구현에서 링크·버튼에 추가
- 키보드로 탭, 접수 카드, 보관 선택을 누를 수 있게. 카드가 `button`인 접수는 이미 버튼이다 (`inbound/page.tsx`)
- 아이콘 버튼에는 `aria-label`. 홈 알림은 이미 있다

## 앱 WebView

`globals.css`의 `--sat`, `--sab`를 헤더와 하단 탭에 유지한다. 새 고정 바가 탭과 겹치면 `--sab`만큼 올린다. 결제 앱으로 나갔다가 돌아오는 URL(`inicis` return, `payment/success`)은 디자인 변경 대상이 아니다.

iOS·Android 실기기는 이 저장소에 프로젝트 파일이 없어 검증하지 못했다.
