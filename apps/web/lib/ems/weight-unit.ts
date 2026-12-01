export type WeightUnit = "g" | "kg";

export function weightToGrams(value: string, unit: WeightUnit): number {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return unit === "kg" ? n * 1000 : n;
}

export function formatWeightForUnit(grams: number, unit: WeightUnit): string {
  if (!grams) return "";
  if (unit === "g") return String(Math.round(grams));
  const kg = grams / 1000;
  return String(Number(kg.toFixed(3)));
}
