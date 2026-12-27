import { describe, expect, it } from "vitest";
import { normalizeSizes } from "./splitPaneSizing";

const sum = (values: number[]) =>
  Number(values.reduce((total, value) => total + value, 0).toFixed(4));

describe("normalizeSizes", () => {
  it.each([
    { name: "先頭に偏った値", values: [98, 1, 1], expected: [80, 10, 10] },
    { name: "中央に偏った値", values: [1, 98, 1], expected: [10, 80, 10] },
    { name: "末尾に偏った値", values: [1, 1, 98], expected: [10, 10, 80] },
    { name: "0を含む値", values: [100, 0, 0], expected: [80, 10, 10] },
  ])("keeps every pane at or above minSize: $name", ({ values, expected }) => {
    expect(normalizeSizes(values, 3, 10, 90)).toEqual(expected);
  });

  it("moves the shortage caused by maxSize to panes that still have room", () => {
    expect(normalizeSizes([98, 1, 1], 3, 10, 50)).toEqual([50, 25, 25]);
  });

  it("keeps values that already satisfy the constraints", () => {
    expect(normalizeSizes([20, 50, 30], 3, 10, 90)).toEqual([20, 50, 30]);
    expect(normalizeSizes([2, 5, 3], 3, 10, 90)).toEqual([20, 50, 30]);
  });

  it.each([
    { name: "minSizeの合計が100%を超える", min: 40, max: 90 },
    { name: "maxSizeの合計が100%に届かない", min: 0, max: 20 },
  ])("splits evenly when constraints cannot be met: $name", ({ min, max }) => {
    expect(normalizeSizes([80, 15, 5], 3, min, max)).toEqual([
      33.3333, 33.3333, 33.3334,
    ]);
  });

  it("satisfies the total and both limits across skewed inputs", () => {
    const samples = [0, 1, 7, 33.3333, 64.2, 98, NaN];
    const limits = [
      [10, 90],
      [5, 40],
      [33.3, 33.4],
      [0, 100],
      [20, 55.55],
    ];

    for (const [min, max] of limits) {
      for (const a of samples) {
        for (const b of samples) {
          for (const c of samples) {
            const sizes = normalizeSizes([a, b, c], 3, min, max);
            const label = JSON.stringify({ a, b, c, min, max, sizes });

            expect(sum(sizes), label).toBe(100);
            expect(Math.min(...sizes), label).toBeGreaterThanOrEqual(min);
            expect(Math.max(...sizes), label).toBeLessThanOrEqual(max);
            // 正規化済みの値を渡し直しても変わらない（controlled値の往復でずれない）。
            expect(normalizeSizes(sizes, 3, min, max), label).toEqual(sizes);
          }
        }
      }
    }
  });
});

describe("normalizeSizes with two panes", () => {
  it("applies the limits to the first pane only", () => {
    expect(normalizeSizes([80, 20], 2, 20, 40)).toEqual([40, 60]);
    expect(normalizeSizes([5, 95], 2, 20, 40)).toEqual([20, 80]);
  });
});
