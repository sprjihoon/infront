import { describe, expect, it } from "vitest";
import { formatWeightForUnit, weightToGrams } from "./weight-unit";

describe("weight unit", () => {
  it("converts kilograms to grams", () => {
    expect(weightToGrams("1.5", "kg")).toBe(1500);
    expect(weightToGrams("1000", "g")).toBe(1000);
    expect(weightToGrams("", "kg")).toBe(0);
  });

  it("formats a gram value into the selected unit", () => {
    expect(formatWeightForUnit(1500, "kg")).toBe("1.5");
    expect(formatWeightForUnit(1000, "g")).toBe("1000");
  });
});