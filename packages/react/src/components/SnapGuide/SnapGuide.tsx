import type { Orientation } from "@gridra-ui/headless";
import type { CSSProperties, HTMLAttributes } from "react";
import type { Cell } from "@gridra-ui/core";
import { clampNumber, normalizeGridLine, normalizeGridSpan } from "@gridra-ui/core/internal";
import { cx } from "../../internal/classNames.js";

export type { Orientation } from "@gridra-ui/headless";

export interface SnapGuideProps extends HTMLAttributes<HTMLDivElement> {
  end?: number;
  orientation?: Orientation;
  // 縦の線はcolumnだけ、横の線はrowだけでも位置が決まる。
  cell?: Partial<Cell>;
  position?: number;
  start?: number;
}

export function SnapGuide({
  className,
  end,
  orientation = "vertical",
  cell,
  position,
  start = 0,
  style,
  ...props
}: SnapGuideProps) {
  // 位置を決める情報がない場合は描画しない。
  if (!cell && position === undefined) {
    return null;
  }

  const snapGuideClassName = cx(
    "gridra-snap-guide",
    `gridra-snap-guide--${orientation}`,
    cell ? "gridra-snap-guide--placement" : "gridra-snap-guide--position",
    className,
  );
  // cellはGrid配置、positionは絶対座標としてstyleへ変換する。
  const snapGuideStyle = {
    ...style,
    ...(cell ? getCellStyle(orientation, cell) : null),
    ...(position !== undefined
      ? getPositionStyle(orientation, position, start, end)
      : null),
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={snapGuideClassName}
      style={snapGuideStyle}
      {...props}
    />
  );
}

function getCellStyle(
  orientation: Orientation,
  cell: Partial<Cell>
): CSSProperties {
  // ガイドの向きに応じて、固定するGrid軸と伸ばすGrid軸を切り替える。
  if (orientation === "vertical") {
    return {
      gridColumn: `${normalizeGridLine(cell.column ?? 1)} / span 1`,
      gridRow: `${normalizeGridLine(cell.row ?? 1)} / span ${normalizeGridSpan(cell.rowSpan)}`,
    };
  }

  return {
    gridColumn: `${normalizeGridLine(cell.column ?? 1)} / span ${normalizeGridSpan(cell.columnSpan)}`,
    gridRow: `${normalizeGridLine(cell.row ?? 1)} / span 1`,
  };
}

function getPositionStyle(
  orientation: Orientation,
  position: number,
  start: number,
  end?: number
): CSSProperties {
  // startとendから線分の長さを求め、end未指定ならコンテナ全体へ伸ばす。
  const normalizedPosition = normalizeCoordinate(position);
  const normalizedStart = normalizeCoordinate(start);
  const normalizedLength =
    end === undefined ? "100%" : normalizeSize(normalizeCoordinate(end) - normalizedStart);

  if (orientation === "vertical") {
    return {
      left: normalizedPosition,
      top: normalizedStart,
      height: normalizedLength,
    };
  }

  return {
    top: normalizedPosition,
    left: normalizedStart,
    width: normalizedLength,
  };
}

function normalizeCoordinate(value: number): number {
  // 不正な座標をCSSへ渡さないよう、0へフォールバックする。
  if (!Number.isFinite(value)) {
    return 0;
  }

  return value;
}

function normalizeSize(value: number): number {
  // endがstartより前でも、負のwidth/heightを生成しない。
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}
