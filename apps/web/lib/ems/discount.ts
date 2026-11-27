/** 우체국 EMS 고객 운임. AtoZ와 같이 상시 10%. 호주·뉴질랜드는 포함하고 그 외 아시아는 제외. */
const EMS_DISCOUNT_EXCLUDED = new Set([
  "CN", "JP", "HK", "TW", "SG", "TH", "VN", "PH", "MY", "ID", "MO", "MN", "KH", "LA", "MM",
]);

export function applyEmsListDiscount(premiumcd: string, countrycd: string, fee: number): number {
  if (premiumcd !== "31" || !Number.isFinite(fee)) return fee;
  if (EMS_DISCOUNT_EXCLUDED.has(countrycd.toUpperCase())) return fee;
  return Math.round(fee * 0.9);
}
