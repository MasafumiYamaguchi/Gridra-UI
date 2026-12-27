import type { CSSProperties, HTMLAttributes } from "react";
import type { Cell, Rect } from "@gridra-ui/core";
import { normalizeGridLine, normalizeGridSpan } from "@gridra-ui/core/internal";
import { cx } from "../../internal/classNames.js";

export interface SelectionBoxProps extends HTMLAttributes<HTMLDivElement> {
  cell?: Cell;
  rect?: Rect;
}

export function SelectionBox({
  className,
  cell,
  rect,
  style,
  ...props
}: SelectionBoxProps) {
  // 座標情報がない場合は選択枠自体をDOMへ残さない。
  if (!rect && !cell) {
    return null;
  }

  const selectionBoxClassName = cx(
    "gridra-selection-box",
    rect ? "gridra-selection-box--rect" : "gridra-selection-box--placement",
    className,
  );
  // rectは絶対座標、cellはCSS Grid座標として同じ枠へ変換する。
  const selectionBoxStyle = {
    ...style,
    ...(rect
      ? {
          left: normalizeCoordinate(rect.x),
          top: normalizeCoordinate(rect.y),
          width: normalizeSize(rect.width),
          height: normalizeSize(rect.height),
        }
      : null),
    ...(cell
      ? {
          gridColumn: `${normalizeGridLine(cell.column)} / span ${normalizeGridSpan(cell.columnSpan)}`,
          gridRow: `${normalizeGridLine(cell.row)} / span ${normalizeGridSpan(cell.rowSpan)}`,
        }
      : null),
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={selectionBoxClassName}
      style={selectionBoxStyle}
      {...props}
    />
  );
}

function normalizeCoordinate(value: number): number {
  // CSSへNaNやInfinityが渡ると枠が消えるため、座標は0へフォールバックする。
  if (!Number.isFinite(value)) {
    return 0;
  }

  return value;
}

function normalizeSize(value: number): number {
  // 幅・高さは有限かつ0以上に制限し、反転した選択枠を作らない。
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}
