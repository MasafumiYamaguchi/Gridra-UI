import type { Cell } from "./cell.js";
import { clampInt, clampNumber } from "./numeric.js";

export interface MinimapNode {
  id: string;
  cell: Cell;
}

// viewportはミニマップ上の表示領域を、グリッド座標系で表す。
export interface MinimapViewport {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MinimapOptions {
  columns?: number;
  rows?: number;
  nodes?: MinimapNode[];
  selectedIds?: string[];
  viewport?: MinimapViewport;
}

/** 独自SVG等にも使えるよう、ミニマップの座標を0〜100の割合で返す。 */
export function getMinimap({
  columns: requestedColumns = 12,
  rows: requestedRows = 6,
  nodes = [],
  selectedIds = [],
  viewport,
}: MinimapOptions = {}) {
  const columns = Number.isFinite(requestedColumns)
    ? Math.max(1, Math.floor(requestedColumns))
    : 12;
  const rows = Number.isFinite(requestedRows)
    ? Math.max(1, Math.floor(requestedRows))
    : 6;
  const selectedSet = new Set(selectedIds);

  return {
    columns,
    rows,
    nodes: nodes.map((node) => {
      const cell = normalizeCell(node.cell, columns, rows);

      return {
        id: node.id,
        selected: selectedSet.has(node.id),
        cell,
        rect: {
          left: toPercent(cell.column - 1, columns),
          top: toPercent(cell.row - 1, rows),
          width: toPercent(cell.columnSpan, columns),
          height: toPercent(cell.rowSpan, rows),
        },
      };
    }),
    viewport: viewport
      ? {
          left: toPercent(clampNumber(viewport.x, 0, columns), columns),
          top: toPercent(clampNumber(viewport.y, 0, rows), rows),
          width: toPercent(
            clampNumber(viewport.width, 0, columns),
            columns,
          ),
          height: toPercent(
            clampNumber(viewport.height, 0, rows),
            rows,
          ),
        }
      : undefined,
  };
}

// グリッド上のセル数を、全体に対する0〜100の割合へ変換する。
function toPercent(value: number, total: number): number {
  return (value / total) * 100;
}

function normalizeCell(
  cell: Cell,
  maxColumns: number,
  maxRows: number,
): Required<Cell> {
  // 位置を先に確定し、残りのセル数をスパンの上限として使う。
  const column = clampInt(cell.column, 1, maxColumns);
  const row = clampInt(cell.row, 1, maxRows);
  const columnSpan = clampInt(
    cell.columnSpan ?? 1,
    1,
    maxColumns - column + 1,
  );
  const rowSpan = clampInt(cell.rowSpan ?? 1, 1, maxRows - row + 1);

  return { column, row, columnSpan, rowSpan };
}
