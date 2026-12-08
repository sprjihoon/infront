import {
  EPOST_CONTRACT_COMP_NM,
  normalizeEpostPhone,
  sanitizeEpostPlainField,
} from './client';

/**
 * 우체국 반품소포(수거) 도착지 — modo CENTER_* 와 동일
 *
 * 수거 물품이 도착하는 곳은 회사 소재지(안심로)가 아니라
 * 동대구우체국 소포실(우체국 계약 등록 주소)입니다.
 *
 * Vercel/로컬 환경변수 INFRONT_CENTER_* 가 비어 있으면 아래 기본값 사용.
 */

/** @deprecated 프로덕션에서 ERR-311 유발 — center.addr2('동대구우체국 2층 소포실') 사용 */
export const EPOST_CENTER_API_ADDR2 = '없음';

export const EPOST_CENTER_DEFAULTS = {
  ordNm: EPOST_CONTRACT_COMP_NM,
  zip: '41142',
  addr1: '대구광역시 동구 동촌로 1',
  addr2: '동대구우체국 2층 소포실',
} as const;

/** 빈 값·다른 계약명·깨진 한글은 인프론트 계약명으로 바꾼다. */
export function springCenterName(value?: string | null): string {
  const name = (value ?? '').trim();
  const questionMarks = name.match(/\?/g)?.length ?? 0;
  if (!name || name.includes('스프링풀필먼트') || questionMarks >= 2 || !/[가-힣]/.test(name)) {
    return EPOST_CONTRACT_COMP_NM;
  }
  return name;
}

/** Vercel env 한글 깨짐(?????)·Latin-1 깨짐 시 계약 기본 주소로 대체 */
export function sanitizeCenterAddr1(addr1: string): string {
  const t = addr1.trim();
  if (t.length < 2) {
    console.warn('[EPOST] INFRONT_CENTER_ADDR1 비어 있음 — 기본 주소 사용');
    return EPOST_CENTER_DEFAULTS.addr1;
  }
  const hasHangul = /[가-힣]/.test(t);
  const mostlyQuestion = (t.match(/\?/g)?.length ?? 0) >= 3;
  if (!hasHangul || mostlyQuestion) {
    console.warn('[EPOST] INFRONT_CENTER_ADDR1 인코딩 오류 — 기본 주소 사용', { raw: t.slice(0, 40) });
    return EPOST_CENTER_DEFAULTS.addr1;
  }
  return t;
}

/** Vercel env 한글 깨짐 시 계약 기본 addr2('동대구우체국 2층 소포실')로 대체 */
export function sanitizeCenterAddr2(addr2: string): string {
  const t = addr2.trim();
  if (t.length < 2) {
    console.warn('[EPOST] INFRONT_CENTER_ADDR2 비어 있음 — 기본값 사용');
    return EPOST_CENTER_DEFAULTS.addr2;
  }
  const hasHangul = /[가-힣]/.test(t);
  const mostlyQuestion = (t.match(/\?/g)?.length ?? 0) >= 2;
  if (!hasHangul || mostlyQuestion) {
    console.warn('[EPOST] INFRONT_CENTER_ADDR2 인코딩 오류 — 기본값 사용', { raw: t.slice(0, 40) });
    return EPOST_CENTER_DEFAULTS.addr2;
  }
  return t;
}

/** modo: CENTER_ADDRESS1/2, CENTER_ZIPCODE, CENTER_RECIPIENT_NAME */
export function resolveInfrontCenterFromEnv(env: NodeJS.ProcessEnv = process.env) {
  const rawAddr1 = (env.INFRONT_CENTER_ADDR1 ?? EPOST_CENTER_DEFAULTS.addr1).trim();
  return {
    ordNm: springCenterName(env.INFRONT_CENTER_ORD_NM ?? EPOST_CENTER_DEFAULTS.ordNm),
    zip: (env.INFRONT_CENTER_ZIPCODE ?? EPOST_CENTER_DEFAULTS.zip).replace(/\D/g, ''),
    addr1: sanitizeCenterAddr1(rawAddr1),
    addr2: sanitizeCenterAddr2(
      sanitizeEpostPlainField((env.INFRONT_CENTER_ADDR2 ?? EPOST_CENTER_DEFAULTS.addr2).trim()),
    ),
    phone: normalizeEpostPhone(env.INFRONT_CENTER_PHONE ?? ''),
    displayName: springCenterName(env.INFRONT_CENTER_NAME ?? EPOST_CENTER_DEFAULTS.ordNm),
  };
}
