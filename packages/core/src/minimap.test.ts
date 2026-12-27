import { expect, it } from "vitest";
import { getMinimap } from "./minimap";

it("normalizes grid and cells without mutation", () => {
  const nodes = [
    { id: "one", cell: { column: 3, row: 2, columnSpan: 20 } },
  ];
  const map = getMinimap({
    columns: 4,
    rows: 4,
    nodes,
    selectedIds: ["one"],
  });

  expect(map.nodes[0]).toMatchObject({
    selected: true,
    rect: { left: 50, top: 25, width: 50, height: 25 },
  });
  expect(nodes[0].cell.columnSpan).toBe(20);
});

it("handles invalid dimensions and clips viewport values", () => {
  const map = getMinimap({
    columns: NaN,
    rows: 0,
    viewport: { x: -1, y: 2, width: 100, height: 0 },
  });

  expect(map.columns).toBe(12);
  expect(map.rows).toBe(1);
  expect(map.viewport).toEqual({ left: 0, top: 100, width: 100, height: 0 });
});

it("returns the same names it receives, with spans filled in", () => {
  const map = getMinimap({
    columns: 4,
    rows: 3,
    nodes: [{ id: "one", cell: { column: 2, row: 1 } }],
  });

  expect(map.columns).toBe(4);
  expect(map.rows).toBe(3);
  expect(map.nodes[0].cell).toEqual({ column: 2, row: 1, columnSpan: 1, rowSpan: 1 });
});
