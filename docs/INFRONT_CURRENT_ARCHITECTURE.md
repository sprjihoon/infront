# INFRONT 현재 구조

작성: 2026-12-08 KST. 화면, API, DB, 결제, 우체국, 관리자는 이 문서에서 바꾸지 않는다.

## 분석 기준

| 항목 | 값 |
| --- | --- |
| 운영에 올라간 브랜치 | `feat/scale-agent` |
| 이 문서의 코드 | `feature/infront-v2-redesign` worktree `C:/Users/one/infront-v2-redesign` |
| HEAD | `7c69e5845bfb4958d622ffcae0759fbfd9adf8ca` |
| 커밋 메시지 | feat: 홈 문구를 스토리지 접수 흐름에 맞춘다. |
| 커밋 시각 | 2026-12-08 11:52:41 +0900 |

원래 작업 트리 `C:/Users/one/infront`의 미커밋 변경은 이 문서의 근거가 아니다.

- `.tmp-modo`
- `supabase/.temp`
- `apps/web/supabase/`

이 저장소의 `supabase/` 아래에는 적용용 SQL 마이그레이션이 없다. 테이블 이름은 앱이 `.from(...)`으로 읽는 곳만 적는다. RLS 정책 본문은 이번 분석에서 열지 못했다. 미확인이다.

## 프로젝트

- 고객 앱: `apps/web`. Next.js 16.2.6, React 19.2.4, Tailwind 4, Supabase, TanStack Query, Pretendard(`apps/web/package.json`).
- 관리자: `apps/admin`. 별도 앱이다.
- 모션 라이브러리(GSAP, Motion, WebGL)는 `apps/web/package.json` dependencies에 없다.
- Capacitor: `apps/web/package.json`의 `build:cap`이 `NEXT_OUTPUT=export`로 정적 빌드를 만든다. `apps/web/next.config.ts`가 그 값일 때 `output: "export"`를 켠다. `capacitor.config.*`는 이 커밋에서 찾지 못했다. `.gitignore`는 `apps/mobile-cap/ios/`, `apps/mobile-cap/android/`를 무시한다. 앱 바이너리 호환은 검증하지 않았다.

## 확정된 서비스 구조

접수 → 보관 → 출고.

배송대행과 묶음배송은 서로 다른 접수가 아니다. 둘 다 같은 방법으로 센터에 넣고, 출고할 때 단독인지 묶음인지, 국내인지 해외인지를 고른다.

근거:

- `apps/web/app/(main)/inbound/page.tsx`: 배송대행 버튼과 묶음배송 버튼이 모두 `/inbound/method?purpose=shipping`으로 간다. 장기보관만 `storage_mode === "long_term"` 보관함이 있으면 그 id로, 없으면 `/storage/new?next=method`로 간다.
- `apps/web/app/(main)/inbound/method/page.tsx`: 방문수거 `/pickup`, 직접 보냈어요 `/register-parcel`, 박스가 필요해요 `/inbound/box`. `purpose`는 `storage` 또는 `shipping`.
- `apps/web/app/(main)/home/HomeClient.tsx`: 배송대행·묶음배송 바로가기가 같은 method URL이다. 문구는 "센터에 넣은 뒤 출고", "센터에 모은 뒤 출고 때 묶음".
- `apps/web/app/(main)/shipping/page.tsx`: 출고 허브는 국내 `/domestic-shipping`, 해외 `/shipping-request`.

아직 갈라진 진입. 이번 단계에서 코드를 고치지 않고 기록만 한다.

- `apps/web/app/(main)/send/page.tsx`: 1단계에서 배송대행/묶음배송을 고르고, 제출 시 배송대행은 `/pickup`, 묶음배송은 `/bundle`로 보낸다.
- 이 페이지로 들어오는 링크: `apps/web/app/(main)/shipping/page.tsx`의 "해외로 보내기", `apps/web/app/(main)/process/page.tsx`.
- `/bundle`은 센터 주소를 보여주는 옆 페이지다. 메인 접수로 쓰지 않는다.
- `/warehouse`는 새 화면이 아니다. `apps/web/next.config.ts`가 `/warehouse`, `/warehouse/:id`를 `/storage`로 영구 리다이렉트한다.

## 고객 화면

하단 탭 `apps/web/components/ui/BottomTabBar.tsx`: 홈 `/home`, 접수 `/inbound`, 보관 `/storage`, 출고 `/shipping`, 마이 `/mypage`. 출고 탭은 `/shipping-request`, `/domestic-shipping`도 활성. 접수 탭은 `/send`, `/bundle`, `/pickup`, `/register-parcel`도 활성.

| 경로 | 역할 |
| --- | --- |
| `/`, `/home` | 홈. 히어로, 로그인 시 진행현황, 무료 안내, 바로가기 |
| `/inbound`, `/inbound/method`, `/inbound/box` | 접수 선택, 방법, 빈 박스 |
| `/pickup`, `/pickup/history` | 방문수거 |
| `/register-parcel` | 직접 발송 등록 |
| `/storage`, `/storage/new`, `/storage/[id]` | 보관 목록, 신규, 상세 |
| `/shipping` | 국내/해외 출고 선택 |
| `/shipping-request` | 해외 출고 신청 한 건 |
| `/domestic-shipping` | 국내 출고 신청 |
| `/shipping-calc`, `/domestic-rates` | 요금 계산 |
| `/orders`, `/orders/[id]` | 해외 주문 목록·상세. 상세에 결제 버튼 |
| `/track` | 운송장 조회 |
| `/return-request` | 반품 신청 |
| `/bundle` | 센터 주소 안내 |
| `/send` | 위 분기 페이지 |
| `/mypage`, `/addresses`, `/notifications`, `/notices`, `/support` | 계정·주소·알림·공지·상담 |
| `/guide`, `/process`, `/pricing`, `/terms`, `/privacy` | 안내·약관 |
| `/login`, `/signup` | 인증 |
| `/shop/**` | 심사 샘플. 고객에게 꺼져 있음 |

`apps/web/lib/shop/visible.ts`의 `SHOP_UI_ENABLED`는 `false`. `apps/web/app/shop/layout.tsx`는 `/home`으로 돌린다. `apps/web/proxy.ts`도 `/shop`을 막는다. 이번 작업에서 켜지 않는다.

## 출고 한 건의 데이터

해외 출고 `POST /api/orders` (`apps/web/app/api/orders/route.ts`):

- `parcel_ids`가 1개 이상이어야 한다. 한 요청이 주문 한 건이다.
- 이미 진행 중 주문에 묶인 소포는 409.
- `packaging_options.consolidate`이면 `packaging_type = COMBINED`, 서비스 코드 `CONSOLIDATE`, 금액 2000.
- 그 외 재포장 `REPACK`, 안심포장 `SPECIAL`, 없으면 `NONE`.
- 생성 시 `status: DRAFT`, `payment_status: UNPAID`.
- 소포와 주문은 `order_parcels`에 연결한다.

국내 출고는 `apps/web/app/api/domestic-orders/route.ts`가 `domestic_orders`에 넣는다. 해외 `orders`와 테이블이 다르다.

여러 목적지로 한 번에 나누는 배송 그룹 테이블이나 API는 `apps/web`에서 찾지 못했다. 신규 개발이다. 이번 UX 범위 밖이다.

고객이 일부만 출고하고 나머지를 보관하는 것은 현재 구조다. 출고 가능한 소포만 고르면 된다. 고르지 않은 소포는 주문에 안 들어간다.

출고 가능 조건 `apps/web/lib/parcel-shippable.ts`: `is_shippable === true`이고 상태가 `SHIPPED`, `RETURNED`, `PICKUP_CANCELLED`, `DISPOSED`가 아닐 것.

진행 중 주문에 묶이면 다시 고르지 못한다. `apps/web/lib/order-reservation.ts`의 `ACTIVE_ORDER_STATUSES`.

## 상태값

고객에게 보이는 소포 단계 `apps/web/lib/parcel-display.ts`.

- 입고중: `PRE_REGISTERED`, `PENDING_PICKUP`, `PICKED_UP`, `INBOUND`, `INSPECTION`/`INSPECTING`
- 출고 가능: `is_shippable`
- 보류: `HOLD`, `PICKUP_CANCELLED`
- 출고 신청에 묶임: 화면 문구 "출고 신청 중"

해외 주문 상태 `apps/web/lib/order-reservation.ts`: `DRAFT`, `INBOUND`, `INSPECTION`, `PACKAGING_REQUESTED`, `PACKAGING_DONE`, `QUOTE_SENT`, `PENDING_PAYMENT`, `PAID`, `CUSTOMS_FILING`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED`. 고객 직접 취소는 `DRAFT`이고 결제가 아닐 때만 `canCustomerCancelOrder`.

이 코드 값을 리뉴얼에서 바꾸지 않는다. 문구만 나중에 다듬을 수 있다.

## 결제

수단과 화면이 한곳에 모여 있지 않다. 결제 버튼을 어느 화면에 둘지는 아직 정하지 않았다. 이번 문서 이후에도 결제 UI를 추가하지 않는다.

| 구분 | 내용 | 근거 | 분류 |
| --- | --- | --- | --- |
| 국내 단건 MID | `infront227`. 카드·계좌이체·가상계좌·간편결제는 README와 샵 카탈로그 정의. 보관/박스 화면은 카드를 고정 전송 | `README.md` PG 절, `apps/web/lib/shop/products.ts` `DOMESTIC_PAYMENT_METHODS`, `storage/[id]/page.tsx`와 `inbound/box/page.tsx`의 `gopaymethod` `Card` | A. 카드창은 그 두 화면에서 열린다. 나머지 국내 수단이 그 화면에서 열리는지는 미확인 |
| 장기보관 월 자동 | `infrontbil` 카드 빌링 | `apps/web/app/api/inicis/billing/issue/route.ts`, `apps/web/app/api/shop/billing/prepare/route.ts` | 코드 있음. 고객 진입이 샵에만 있으면 B |
| 해외 단건 PayPal | USD 주문 생성·캡처 | `apps/web/app/api/paypal/create-order/route.ts` 등 | 샵과 보관 상세에서 호출 코드가 있다. 샵은 비활성 |
| 알리페이 | 이니시스 `onlyalipay`. 승인된 단건 | `apps/web/lib/inicis/pay-method.ts` | B. 선택 UI는 비활성 `/shop` |
| 위챗페이 | 이니시스 `onlywechat`. 승인된 단건 | 같은 파일 | B |
| 사용 조건 | 외국인/해외고객, 이메일 인증, 단건, 원화. 월 자동에는 쓰지 않음 | `apps/web/lib/shop/prepare-order.ts` | 샵 주문 검증에만 연결 |
| 해외카드 | `intl_card`는 열린 목록에 없음. 해외 카드는 PayPal | `OPEN_GLOBAL_PAYMENT_METHODS` | 닫힘 유지 |
| 해외 주문 상세 결제 | 토스페이먼츠 카드. `NEXT_PUBLIC_TOSS_CLIENT_KEY`가 없으면 알림만 | `apps/web/components/orders/PaymentButton.tsx`, `OrderDetailView.tsx` | 코드는 A 후보. 운영 키 설정은 이번 분석에서 조회하지 않음. 미확인 |
| 견적 대기 카드 | 주문 상태가 `QUOTE_SENT` 또는 `PENDING_PAYMENT`이면 홈이 `/orders/{id}`로 보냄 | `apps/web/lib/action-dashboard.ts` | A. 문구는 "견적이 도착했어요" |
| 페이레터, 구매대행, 결제대행 | 고객 앱 결제 경로에 없음 | 이번 grep | 추가하지 않음 |

홈 진행현황의 "결제하기"는 새 결제 단계가 아니다. 이미 있는 주문 상세로 보내는 링크다.

요금 계산은 `apps/web/app/(main)/shipping-calc/page.tsx`가 EMS·K-Packet 등을 고르고 `apps/web/app/api/ems/quote/route.ts`를 쓴다. 새 요금표를 만들지 않는다. 계산기 금액은 예상이다. 확정은 실측 뒤 주문 상태 `QUOTE_SENT` 이후다. 이 순서를 바꾸지 않는다.

## 사진과 영상

고객이 보는 사진:

- 보관 목록 `photo_url`: `apps/web/app/api/storage/all-items/route.ts`, `StorageClient.tsx`
- 적치 사진 `parcel_media`, `stage = PUTAWAY_PHOTO`: `apps/web/lib/storage/putaway-photos.ts`

적치 사진이 없을 때 목업을 켠다. `apps/web/lib/storage/mock-putaway-photo.ts`의 `shouldUsePutawayMock`은 `NEXT_PUBLIC_SHOW_PUTAWAY_MOCK`이 `"false"`가 아니면 목업(Unsplash URL, `MOCK-PUTAWAY-001`)을 반환한다. 운영에서 이 값이 꺼져 있는지는 이번 분석에서 확인하지 못했다. 가짜 사진을 실제 입고처럼 보일 위험이 있다. 이번 작업에서는 환경변수를 바꾸지 않는다.

Cloudflare Stream 업로드는 관리자에만 있다.

- `apps/admin/app/api/admin/inbound/stream-upload/route.ts`
- `apps/admin/app/api/admin/outbound/[id]/stream-upload/route.ts`
- 출고 세션은 `video_stream_uid`를 저장할 수 있다.

`apps/web`에서 고객이 Stream 영상을 재생하는 화면은 찾지 못했다. 고객 영상 조회는 현재 기능으로 적지 않는다. `.tmp-modo` 안의 영상 코드는 쓰지 않는다.

## 관리자

고객 접수·출고와 맞닿는 화면:

- 입고 `apps/admin/app/(dashboard)/inbound/page.tsx`
- 소포 `parcels`, `parcels/[id]`
- 해외 출고 `outbound`, `orders`, `orders/[id]/label`
- 국내 출고 `domestic-orders`, `domestic-orders/[id]/label`
- 보관 `storage`, `customer-storages`
- 송장 PDF `apps/admin/lib/ems/form-pdf.ts`

`form-pdf.ts`에는 EMS 상품 표식 가리기, 수취인 `atFit`이 들어 있다. 이 커밋에 파일이 있다는 뜻이다. 관리자 운영 사이트가 이 커밋을 돌리는지는 이번 문서 작성에서 Vercel을 다시 조회하지 않았다. 2026-12-08 이전 작업에서는 관리자 프리뷰가 `supabaseUrl is required`로 실패해 프로덕션 승격이 보류됐다. 운영 반영은 미확인이다. 고객 출고 payload를 이 문서 작업에서 바꾸지 않는다.

## 분류

### A. 고객이 지금 쓰는 기능

접수(배송대행·묶음배송 동일 method, 장기보관), 방문수거, 직접 발송, 빈 박스, 보관 목록·상세, 국내 출고, 해외 출고 한 건, 합포장 2,000원, 요금 계산, 운송장 조회, 반품 신청, 주문 목록, 홈 진행현황, 하단 탭, 로그인.

방문수거 API: `apps/web/app/api/pickup/route.ts`. 박스 수만큼 우체국 접수를 반복하는 로직은 이 커밋에 포함돼 있다. 이번 작업에서 호출 방식을 바꾸지 않는다.

### B. 코드는 있으나 고객 경로가 꺼져 있거나 진입이 불명확한 기능

- `/shop` 전체. 알리페이·위챗페이 선택, 샵 빌링, 샵 카탈로그.
- 적치 사진 목업. 환경변수에 따라 고객에게 보일 수 있다. 운영 값은 미확인.
- 해외 주문 상세의 토스 결제. 코드는 연결되어 있다. 운영 클라이언트 키는 미확인.
- `/send` → `/bundle` 분기. 화면은 열려 있으나 메인 접수와 다르다.

### C. 나중에 화면만 개선할 후보

홈이 같은 접수를 배송대행·묶음배송 카드 두 장으로 보여 주는 점. 접수 부제가 "중 고릅니다"인 점. 보관이 창고 관리 화면에 가까운 점. 출고 신청 입력 순서. 요금 계산 결과와 확정 견적의 구분 문구. 상태 배지의 색이 브랜드 빨강 밖에 indigo·green·orange를 쓰는 점(`parcel-display.ts`). 하단 탭 이름과 구조는 유지한다.

### D. 별도 개발

- 여러 목적지 일괄 출고, 배송 그룹
- 중국어 간체·영어 고객 UI. `next-intl` 또는 locale 라우트는 `apps/web`에 없다. 샵 문구 일부만 한/영이다.
- 알리페이·위챗페이 선택 UI를 실제 출고·보관 결제에 붙이는 일
- 결제창을 열 위치의 결정과 구현
- 고객 화면의 입고·출고 영상 재생
- 관리자 기능 확장, 고급 스크롤 연출
- iOS·Android 앱 소스 검증. 이 저장소만으로는 불가

## 보호

다음을 리뉴얼 구현 단계에서도 유지한다. 이번 PHASE 0·1에서는 파일을 수정하지 않는다.

고객 접수 API, 방문수거 API, 입고 처리, 소포·재고 구조, 출고 신청 API, 상태 전환, 결제 API, 우체국 연동, 관리자 화면, 해외 송장 데이터, PDF, DB 스키마, RLS, 인증.

브랜드 색은 `apps/web/app/globals.css`의 `--color-brand-600: #de2910`.
