import { expect, it } from "vitest";
import { getProgress } from "./getProgress";

it("clamps values and computes fraction", () => {
  expect(getProgress({ value: 120, max: 80 })).toMatchObject({
    percent: 100,
    clampedValue: 80,
  });
  expect(getProgress({ value: -5, max: 0 })).toMatchObject({
    normalizedMax: 100,
    clampedValue: 0,
  });
});

it("omits determined aria values only when value is absent", () => {
  expect(getProgress().rootProps["aria-valuenow"]).toBeUndefined();
  expect(getProgress({ value: NaN }).rootProps["aria-valuenow"]).toBe(0);
});
