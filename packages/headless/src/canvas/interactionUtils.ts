import type { Cell } from "./types.js";
import type { Point } from "@gridra-ui/core";
import { normalizeCell, normalizeCellForDrag, normalizeGridSpan, type GridMetrics } from "./geometry.js";

export interface CellInput {
  metrics: GridMetrics;
  currentPoint: Point;
  origin: Point;
  startCell: Cell;
}

function getCellDelta({ metrics, currentPoint, origin }: CellInput) {
  return {
    x: Math.round((currentPoint.x - origin.x) / metrics.columnStep),
    y: Math.round((currentPoint.y - origin.y) / metrics.rowStep),
  };
}

interface CellGrid { columns: number; rows: number }

/** 移動なら場所を、サイズ変更なら広がりを、列と行の数だけ変える。 */
export function shiftCell(
  type: "drag" | "resize", cell: Cell, delta: Point, { columns, rows }: CellGrid,
): Cell {
  // 移動はspanを維持し、配置の終端がグリッド内に収まるように補正する。
  if (type === "drag") return normalizeCellForDrag({ ...cell,
    column: cell.column + delta.x, row: cell.row + delta.y,
  }, columns, rows);
  // リサイズは配置の始点を維持し、残りのセル数でspanを制限する。
  return normalizeCell({ ...cell,
    columnSpan: normalizeGridSpan(cell.columnSpan) + delta.x,
    rowSpan: normalizeGridSpan(cell.rowSpan) + delta.y,
  }, columns, rows);
}

export function computeDragCell(input: CellInput): Cell {
  return shiftCell("drag", input.startCell, getCellDelta(input), input.metrics);
}

export function computeResizeCell(input: CellInput): Cell {
  return shiftCell("resize", input.startCell, getCellDelta(input), input.metrics);
}

/** 押した場所のCellを、移動なら左上、サイズ変更なら右下の角にする。 */
export function moveCellToPoint(
  type: "drag" | "resize", cell: Cell, point: Point, metrics: GridMetrics,
): Cell {
  const line = (value: number, padding: number, step: number, max: number) =>
    Math.min(max, Math.max(1, Math.floor((value - padding) / step) + 1));
  const column = line(point.x, metrics.paddingLeft, metrics.columnStep, metrics.columns);
  const row = line(point.y, metrics.paddingTop, metrics.rowStep, metrics.rows);
  const delta = type === "drag"
    ? { x: column - cell.column, y: row - cell.row }
    : { x: column - (cell.column + normalizeGridSpan(cell.columnSpan) - 1),
        y: row - (cell.row + normalizeGridSpan(cell.rowSpan) - 1) };
  return shiftCell(type, cell, delta, metrics);
}
