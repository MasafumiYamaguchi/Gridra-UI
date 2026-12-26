import { describe, expect, it } from "vitest";
import { computeDragCell, computeResizeCell, moveCellToPoint, shiftCell } from "./interactionUtils";
import type { GridMetrics } from "./geometry";

const metrics: GridMetrics = {
  width: 600, height: 400, columns: 12, rows: 6,
  cellWidth: 50, cellHeight: 400 / 6, columnStep: 50, rowStep: 400 / 6,
  paddingLeft: 0, paddingTop: 0, columnGap: 0, rowGap: 0,
};

describe("cell calculations from metric snapshots", () => {
  it("moves by rounded cell deltas", () => {
    expect(computeDragCell({ metrics, currentPoint: { x: 350, y: 250 }, origin: { x: 300, y: 200 },
      startCell: { column: 3, row: 2 } })).toEqual({ column: 4, row: 3, columnSpan: 1, rowSpan: 1 });
  });
  it("clamps movement to grid starts", () => {
    expect(computeDragCell({ metrics, currentPoint: { x: -500, y: -500 }, origin: { x: 300, y: 200 },
      startCell: { column: 3, row: 2 } })).toEqual({ column: 1, row: 1, columnSpan: 1, rowSpan: 1 });
  });
  it("preserves spans when moved against the far boundary", () => {
    expect(computeDragCell({ metrics, currentPoint: { x: 2000, y: 2000 }, origin: { x: 0, y: 0 },
      startCell: { column: 3, row: 2, columnSpan: 3, rowSpan: 2 } }))
      .toEqual({ column: 10, row: 5, columnSpan: 3, rowSpan: 2 });
  });
  it("resizes spans by rounded cell deltas", () => {
    expect(computeResizeCell({ metrics, currentPoint: { x: 400, y: 300 }, origin: { x: 350, y: 250 },
      startCell: { column: 3, row: 2, columnSpan: 2, rowSpan: 1 } }))
      .toEqual({ column: 3, row: 2, columnSpan: 3, rowSpan: 2 });
  });
  it("preserves the start and clamps resize spans to the remaining cells", () => {
    expect(computeResizeCell({ metrics, currentPoint: { x: 2000, y: 2000 }, origin: { x: 0, y: 0 },
      startCell: { column: 11, row: 5 } })).toEqual({ column: 11, row: 5, columnSpan: 2, rowSpan: 2 });
  });
});

describe("shiftCell", () => {
  const grid = { columns: 4, rows: 4 };
  it("moves the start and keeps the spans inside the grid", () => {
    const cell = { column: 1, row: 1, columnSpan: 2, rowSpan: 1 };
    expect(shiftCell("drag", cell, { x: 1, y: 1 }, grid)).toEqual({ column: 2, row: 2, columnSpan: 2, rowSpan: 1 });
    expect(shiftCell("drag", cell, { x: 9, y: -9 }, grid)).toEqual({ column: 3, row: 1, columnSpan: 2, rowSpan: 1 });
  });
  it("changes the spans and keeps the start", () => {
    const cell = { column: 3, row: 2 };
    expect(shiftCell("resize", cell, { x: 1, y: 1 }, grid)).toEqual({ column: 3, row: 2, columnSpan: 2, rowSpan: 2 });
    expect(shiftCell("resize", cell, { x: 9, y: -9 }, grid)).toEqual({ column: 3, row: 2, columnSpan: 2, rowSpan: 1 });
  });
});

describe("moveCellToPoint", () => {
  // 余白10px、間隔10px、Cellは40px。
  const spaced: GridMetrics = { width: 210, height: 210, columns: 4, rows: 4, cellWidth: 40, cellHeight: 40,
    columnStep: 50, rowStep: 50, paddingLeft: 10, paddingTop: 10, columnGap: 10, rowGap: 10 };
  const cell = { column: 1, row: 1, columnSpan: 2, rowSpan: 2 };
  it("puts the top-left corner in the pressed Cell", () => {
    expect(moveCellToPoint("drag", cell, { x: 65, y: 115 }, spaced)).toEqual({ column: 2, row: 3, columnSpan: 2, rowSpan: 2 });
  });
  it("puts the bottom-right corner in the pressed Cell", () => {
    expect(moveCellToPoint("resize", cell, { x: 165, y: 115 }, spaced)).toEqual({ column: 1, row: 1, columnSpan: 4, rowSpan: 3 });
  });
  it("clamps points outside the grid and keeps at least one Cell", () => {
    expect(moveCellToPoint("drag", cell, { x: 900, y: -900 }, spaced)).toEqual({ column: 3, row: 1, columnSpan: 2, rowSpan: 2 });
    expect(moveCellToPoint("resize", { column: 3, row: 3 }, { x: 0, y: 0 }, spaced))
      .toEqual({ column: 3, row: 3, columnSpan: 1, rowSpan: 1 });
  });
});
