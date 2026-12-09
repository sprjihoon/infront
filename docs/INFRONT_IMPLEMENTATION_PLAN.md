# INFRONT 구현 계획

작성: 2026-12-08 KST. PHASE 0·1 문서만 승인된 상태다. 이 파일의 순서는 다음 승인 뒤에 한다. 화면 구현은 시작하지 않는다.

## 브랜치

| 항목 | 값 |
| --- | --- |
| 운영 중인 고객 브랜치 | `feat/scale-agent` @ `7c69e58` |
| 리뉴얼 브랜치 | `feature/infront-v2-redesign` |
| worktree | `C:/Users/one/infront-v2-redesign` |
| 원래 작업 트리 | `C:/Users/one/infront`. 미커밋 `.tmp-modo`, `supabase/.temp/cli-latest`, `apps/web/supabase/`는 그대로 둔다 |

커밋, push, merge, 운영 배포, DB 마이그레이션, 실결제는 이 단계에 없다.

다음 구현도 이 브랜치에서만 하고, `feat/scale-agent`에 바로 넣지 않는다. 배포는 별도 승인 뒤에 Preview가 Ready인 뒤에만 한다. 이번 문서 작업은 배포하지 않는다.

롤백: 문서는 커밋 전이므로 worktree에서 파일 삭제로 되돌린다. 이후 구현 커밋은 그 커밋만 revert한다. 운영 별칭은 승인된 배포 절차로만 이전 배포에 되돌린다.

## 이번에 한 일

`docs/`에 새 파일 다섯 개만 추가했다. 기존 `docs/DEVELOPMENT_STATUS.md`, `docs/KG_INICIS_AUDIT.md`, `docs/audit-captures/`는 수정하지 않았다.

## 다음 구현 순서

승인 후에만, 한 단계씩.

1. 디자인 토큰을 `globals.css`에 문서대로 추가. 페이지 색을 한꺼번에 바꾸지 않는다.
2. 버튼, 입력, 배지, 빈 상태, 오류 한 줄을 공통 컴포넌트로. 접수·결제 폼에 바로 끼우지 않고 스토리 없이 기존 페이지 한 곳만 시범.
3. 비로그인 홈. 문구는 오늘 배포본과 후보 문장을 비교한 뒤 링크는 유지.
4. 로그인 홈. `ActionDashboard` 순서만. 새 상태 없음.
5. 접수 진입 문구. `/inbound` 부제가 두 서비스를 고르는 것처럼 읽히지 않게. `/send`를 method로 모으는 것은 이 단계의 마지막. API 변경 없음.
6. `/storage` 목록·상세. 있는 필드만. 목업 사진을 디자인 데이터로 쓰지 않음.
7. `/shipping`, `/shipping-request`, `/domestic-shipping` 레이아웃. `parcel_ids` 한 건, 합포장 2,000원 유지.
8. `/shipping-calc` 문구. 예상과 확정 구분. quote API 유지.
9. `/orders`, `/track`, `/mypage` 배지와 여백.
10. 회귀 확인. 아래 시나리오. 실결제·운영 DB 변경 없음.

## 예상으로 건드릴 파일

다음 승인 뒤의 후보다. 지금은 수정하지 않았다.

- `apps/web/app/globals.css`
- `apps/web/app/(main)/home/HomeClient.tsx`
- `apps/web/components/home/HeroBanner.tsx`
- `apps/web/components/ActionDashboard.tsx`
- `apps/web/app/(main)/inbound/page.tsx`
- `apps/web/app/(main)/inbound/method/page.tsx`
- `apps/web/app/(main)/send/page.tsx` (링크 목적지뿐)
- `apps/web/app/(main)/storage/StorageClient.tsx`
- `apps/web/app/(main)/storage/[id]/page.tsx` (표시만. 결제 폼 필드는 유지)
- `apps/web/app/(main)/shipping/page.tsx`
- `apps/web/app/(main)/shipping-request/page.tsx`
- `apps/web/app/(main)/shipping-calc/page.tsx`
- `apps/web/components/ui/BottomTabBar.tsx` (스타일만. 라벨·href 유지)
- `apps/web/lib/parcel-display.ts` (클래스 문자열만, 상태 분기 유지)

## 유지할 파일

- `apps/web/app/api/pickup/route.ts`와 `apps/web/lib/epost/**`
- `apps/web/app/api/orders/route.ts`
- `apps/web/app/api/domestic-orders/**`
- `apps/web/app/api/inicis/**`
- `apps/web/app/api/paypal/**`
- `apps/web/app/api/eximbay/**`
- `apps/web/app/api/ems/quote/route.ts`
- `apps/web/lib/inicis/pay-method.ts`
- `apps/web/lib/shop/visible.ts` (`SHOP_UI_ENABLED` false 유지)
- `apps/web/lib/order-reservation.ts`의 상태 배열
- `apps/web/lib/parcel-shippable.ts`
- `apps/admin/**` 전체. 송장 PDF 포함
- `.tmp-modo`, `supabase/.temp`, `apps/web/supabase/`

API 변경 필요 여부: 위 1–10단계는 없음. 다중 목적지, 알리·위챗을 보관/출고 결제에 붙이기, 결제 위치 통합은 별도 프로젝트이며 API·관리자 영향이 있다.

## 영향도

| 항목 | 1–10단계 | 별도 프로젝트 |
| --- | --- | --- |
| 관리자 작업 | 없음. 고객 payload 동일 | 배송 그룹이면 출고 화면·송장·피킹이 바뀜 |
| 결제 | 버튼 위치와 수단을 늘리지 않음 | 알리 `onlyalipay`, 위챗 `onlywechat`를 어느 화면에 둘지 결정 후 |
| 운영 위험 | 문구가 접수 경로를 바꾸면 위험. URL을 유지하면 낮음 | 높음. 상태값·중복 출고·결제 단위 |

## 회귀로 볼 시나리오

테스트 데이터만. 실결제와 운영 데이터 변경은 하지 않는다.

- 로그인, 접수에서 배송대행·묶음배송이 같은 method로 가는지
- 장기보관이 기존 보관함으로 가는지
- 방문수거 화면이 열리고 박스 수 문구가 남아 있는지. 우체국 호출은 테스트 키로만, 이번 문서 단계에서는 호출하지 않음
- 직접 발송, 보관 목록, 출고 가능 소포만 선택
- 해외 신청 body에 `parcel_ids` 한 세트, 합포장 시 2000
- 국내 신청이 `domestic_orders`로 가는지
- 선택하지 않은 소포가 주문에 없는지
- 진행 중 주문 소포가 다시 안 골라지는지
- `/shipping-calc`가 기존 quote를 호출하는지
- `/warehouse`가 `/storage`로 가는지
- `/shop`이 홈으로 가는지
- 하단 탭 다섯 이름
- 브랜드 `#de2910`이 주요 버튼에 남아 있는지

모바일 앱, 위챗 인앱, 중국 접속, 결제 앱 복귀는 이 저장소만으로 불가. 미확인으로 남긴다.

## 별도 프로젝트

- 다중 목적지 일괄 출고. 먼저 볼 것: `orders`와 `order_parcels`, `domestic_orders`, 중복 출고(`order-reservation.ts`), 포장, 요금, 관리자 출고, 결제 단위, 일부 취소.
- 중국어 간체와 영어.
- 알리페이 선택 UI, 위챗페이 선택 UI.
- 결제창을 열 위치. 지금은 빈 박스·보관 상세(이니시스 카드), 해외 주문 상세(토스, 운영 키 미확인), 비활성 샵(알리·위챗·PayPal)으로 나뉘어 있다.
- 관리자 확장과 운영 배포. 송장 PDF가 관리자 프로덕션에 있는지는 미확인.
- 고급 스크롤 연출.

## 위험과 미확인

- 운영 사이트는 `main`이 아니라 `feat/scale-agent`다. 리뉴얼을 그 브랜치에 올려 배포하면 오늘 접수·홈이 바뀐다.
- `git add .`는 쓰지 않는다. `.tmp-modo`가 따라 들어간다.
- 적치 사진 목업이 기본으로 켜질 수 있다. 운영 env 미확인.
- 해외 주문 결제가 토스 SDK다. README의 이니시스·PayPal 설명과 화면이 다르다. 키 존재는 미확인. 구현 전에 어느 쪽을 살릴지 정해야 한다. 이번 순서는 그 버튼을 옮기지 않는다.
- 관리자 프리뷰 실패와 PDF 미승격은 2026-12-08 이전 관찰이다. 이번 문서에서 Vercel을 다시 보지 않았다.
- 레퍼런스 로그인 화면, 토스 본문, Wise·Easyship 계산기 조작, Apple·Stripe 모션은 미확인.
- 스키마 SQL과 RLS는 이 체크아웃에서 확인하지 못했다.
- Capacitor iOS/Android 소스는 gitignore라 검증하지 못했다.

## 중단점

문서 다섯 개 검토 전에는 PHASE 2와 화면 수정으로 넘어가지 않는다.
