import { describe, expect, it } from "vitest";
import { applyEmsListDiscount } from "./discount";

describe("applyEmsListDiscount", () => {
  it("discounts EMS outside excluded Asia, including Australia", () => {
    expect(applyEmsListDiscount("31", "US", 10000)).toBe(9000);
    expect(applyEmsListDiscount("31", "AU", 10000)).toBe(9000);
    expect(applyEmsListDiscount("31", "JP", 10000)).toBe(10000);
    expect(applyEmsListDiscount("32", "US", 10000)).toBe(10000);
  });
});
