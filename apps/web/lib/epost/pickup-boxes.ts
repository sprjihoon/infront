/**
 * 우체국 계약소포 InsertOrder — 반품 수거 (modo shipments-book pickup 패턴)
 *
 * @see https://github.com/sprjihoon/modo — apps/edge/supabase/functions/shipments-book
 * @see apps/edge/supabase/functions/_shared/epost/order.ts
 *
 * 반품 수거: payType=2(착불), reqType=2(반품소포)
 *   ord* = 물류센터(도착), rec* = 고객(발송) — 송장 7로 시작
 * 우체국 qty 는 운송장을 늘리지 않는다.
 * 박스 수만큼 InsertOrder 를 반복해 운송장을 각각 받는다.
 *
 * modo 프로덕션 기본: weight=2, volume=60, microYn=N
 * UI에서는 우체국 규격(5/10/20/30kg) 선택 가능 — API에 weight/volume 전달
 */

export type PickupBoxSizeCode =
  | "DEFAULT" // modo 기본 — 2kg / 60cm
  | "SMALL"
  | "MEDIUM"
  | "LARGE"
  | "XL";

export interface PickupBoxSizeSpec {
  code: PickupBoxSizeCode;
  label: string;
  desc: string;
  weight: number;
  volume: number;
  /** 수거비 (원) — 스토리지 서비스 수거 신청 시 적용 */
  pickup_fee: number;
}

export const PICKUP_BOX_SIZES: PickupBoxSizeSpec[] = [
  {
    code: "DEFAULT",
    label: "극소형",
    desc: "2kg · 60cm (세변의 합)",
    weight: 2,
    volume: 60,
    pickup_fee: 3000,
  },
  {
    code: "SMALL",
    label: "소형",
    desc: "5kg · 80cm (세변의 합)",
    weight: 5,
    volume: 80,
    pickup_fee: 5000,
  },
  {
    code: "MEDIUM",
    label: "중형",
    desc: "10kg · 100cm (세변의 합)",
    weight: 10,
    volume: 100,
    pickup_fee: 8000,
  },
  {
    code: "LARGE",
    label: "대형",
    desc: "20kg · 120cm (세변의 합)",
    weight: 20,
    volume: 120,
    pickup_fee: 12000,
  },
  {
    code: "XL",
    label: "특대형",
    desc: "30kg · 160cm (세변의 합)",
    weight: 30,
    volume: 160,
    pickup_fee: 18000,
  },
];

export const PICKUP_BOX_SIZE_MAP = Object.fromEntries(
  PICKUP_BOX_SIZES.map((s) => [s.code, s])
) as Record<PickupBoxSizeCode, PickupBoxSizeSpec>;

/** 한 번 신청에서 반복 접수할 수 있는 박스 수. 박스 1개 = InsertOrder 1회 */
export const PICKUP_MAX_BOX_COUNT = 10;

/** modo insertOrder 기본값과 동일 */
export const PICKUP_DEFAULT_SIZE: PickupBoxSizeCode = "DEFAULT";

export interface PickupBoxInput {
  size_code: PickupBoxSizeCode;
}

export function resolvePickupBoxList(input: {
  boxes?: PickupBoxInput[];
  box_count?: number;
  box_size?: PickupBoxSizeCode;
  weight?: number;
  volume?: number;
}): PickupBoxSizeSpec[] {
  if (input.boxes?.length) {
    if (input.boxes.length > PICKUP_MAX_BOX_COUNT) {
      throw new Error(`박스는 한 번에 ${PICKUP_MAX_BOX_COUNT}개까지 접수할 수 있습니다.`);
    }
    return input.boxes.map((box) => {
      const spec = PICKUP_BOX_SIZE_MAP[box.size_code];
      if (!spec) throw new Error(`잘못된 박스 규격: ${box.size_code}`);
      return spec;
    });
  }

  const count = Math.floor(input.box_count ?? 1);
  if (!Number.isFinite(count) || count < 1) {
    throw new Error('박스 수는 1개 이상이어야 합니다.');
  }
  if (count > PICKUP_MAX_BOX_COUNT) {
    throw new Error(`박스는 한 번에 ${PICKUP_MAX_BOX_COUNT}개까지 접수할 수 있습니다.`);
  }

  const sizeCode = input.box_size ?? PICKUP_DEFAULT_SIZE;
  const spec = PICKUP_BOX_SIZE_MAP[sizeCode];
  if (!spec) throw new Error(`잘못된 박스 규격: ${sizeCode}`);

  return Array.from({ length: count }, () => spec);
}

export function pickupBoxSummary(spec: PickupBoxSizeSpec): string {
  return `${spec.label} · ${spec.weight}kg · ${spec.volume}cm`;
}

export function pickupBoxListSummary(specs: PickupBoxSizeSpec[]): string {
  const groups: { spec: PickupBoxSizeSpec; count: number }[] = [];
  for (const spec of specs) {
    const last = groups[groups.length - 1];
    if (last && last.spec.code === spec.code) last.count += 1;
    else groups.push({ spec, count: 1 });
  }
  return groups
    .map((group) => `${group.spec.label} ${group.count}개 · ${group.spec.weight}kg · ${group.spec.volume}cm`)
    .join(', ');
}

import { formatEpostOrderNo } from './client';

/** 우체국 InsertOrder orderNo — SPB+timestamp+seq (formatEpostOrderNo와 동일) */
export function formatPickupOrderNo(_customerCode: string | undefined, parcelId: string, index = 0): string {
  const base = parseInt(parcelId.replace(/[^0-9]/g, '').slice(-6) || '1', 16) % 10000 || 1;
  const seq = (base + index) % 10000 || 1;
  return formatEpostOrderNo('SPB', seq);
}

export function assertUniquePickupOrderNos(orderNos: string[]): void {
  if (new Set(orderNos).size !== orderNos.length) {
    throw new Error('orderNo 중복 — 고객코드만 사용하면 안 됩니다');
  }
}
