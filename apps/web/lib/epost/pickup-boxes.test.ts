import { describe, expect, it } from "vitest";
import {
  PICKUP_MAX_BOX_COUNT,
  formatPickupOrderNo,
  resolvePickupBoxList,
} from "./pickup-boxes";

describe("resolvePickupBoxList", () => {
  it("repeats the selected size once per box", () => {
    const specs = resolvePickupBoxList({ box_count: 3, box_size: "MEDIUM" });
    expect(specs).toHaveLength(3);
    expect(specs.every((spec) => spec.weight === 10 && spec.volume === 100)).toBe(true);
  });

  it("accepts one spec per box entry", () => {
    const specs = resolvePickupBoxList({
      boxes: [{ size_code: "SMALL" }, { size_code: "LARGE" }],
    });
    expect(specs.map((spec) => spec.code)).toEqual(["SMALL", "LARGE"]);
  });

  it("rejects a count above the repeat limit", () => {
    expect(() => resolvePickupBoxList({ box_count: PICKUP_MAX_BOX_COUNT + 1, box_size: "DEFAULT" }))
      .toThrow(`${PICKUP_MAX_BOX_COUNT}개`);
  });
});

describe("formatPickupOrderNo", () => {
  it("gives each box in the same request a different order number", () => {
    const parcelId = "11111111-1111-1111-1111-111111111111";
    const first = formatPickupOrderNo(undefined, parcelId, 0);
    const second = formatPickupOrderNo(undefined, parcelId, 1);
    expect(first).not.toBe(second);
  });
});
