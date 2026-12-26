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

export function computeDragCell(input: CellInput): Cell {
  const { metrics, startCell } = input;
  const delta = getCellDelta(input);
  // 移動はspanを維持し、配置の終端がグリッド内に収まるように補正する。
  return normalizeCellForDrag({ ...startCell,
    column: startCell.column + delta.x, row: startCell.row + delta.y,
  }, metrics.columns, metrics.rows);
}

export function computeResizeCell(input: CellInput): Cell {
  const { metrics, startCell } = input;
  const delta = getCellDelta(input);
  // リサイズは配置の始点を維持し、残りのセル数でspanを制限する。
  return normalizeCell({ ...startCell,
    columnSpan: normalizeGridSpan(startCell.columnSpan) + delta.x,
    rowSpan: normalizeGridSpan(startCell.rowSpan) + delta.y,
  }, metrics.columns, metrics.rows);
}
