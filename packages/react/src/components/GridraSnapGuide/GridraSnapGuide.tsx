import type { GridraSnapGuideOrientation } from "@gridra-ui/headless";
import type { CSSProperties, HTMLAttributes } from "react";
import { clampNumber, normalizeGridLine, normalizeGridSpan } from "@gridra-ui/core";
import { cx } from "../../internal/classNames.js";

export type { GridraSnapGuideOrientation } from "@gridra-ui/headless";

export interface GridraSnapGuidePlacement {
  column?: number;
  row?: number;
  columnSpan?: number;
  rowSpan?: number;
}

export interface GridraSnapGuideProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  end?: number;
  orientation?: GridraSnapGuideOrientation;
  placement?: GridraSnapGuidePlacement;
  position?: number;
  start?: number;
  visible?: boolean;
}

export function GridraSnapGuide({
  active = true,
  className,
  end,
  orientation = "vertical",
  placement,
  position,
  start = 0,
  style,
  visible = true,
  ...props
}: GridraSnapGuideProps) {
  // ガイドが無効な場合や、位置を決める情報がない場合は描画しない。
  if (!visible || !active) {
    return null;
  }

  if (!placement && position === undefined) {
    return null;
  }

  const snapGuideClassName = cx(
    "gridra-snap-guide",
    `gridra-snap-guide--${orientation}`,
    placement ? "gridra-snap-guide--placement" : "gridra-snap-guide--position",
    className,
  );
  // placementはGrid配置、positionは絶対座標としてstyleへ変換する。
  const snapGuideStyle = {
    ...style,
    ...(placement ? getPlacementStyle(orientation, placement) : null),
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

function getPlacementStyle(
  orientation: GridraSnapGuideOrientation,
  placement: GridraSnapGuidePlacement
): CSSProperties {
  // ガイドの向きに応じて、固定するGrid軸と伸ばすGrid軸を切り替える。
  if (orientation === "vertical") {
    return {
      gridColumn: `${normalizeGridLine(placement.column ?? 1)} / span 1`,
      gridRow: `${normalizeGridLine(placement.row ?? 1)} / span ${normalizeGridSpan(placement.rowSpan)}`,
    };
  }

  return {
    gridColumn: `${normalizeGridLine(placement.column ?? 1)} / span ${normalizeGridSpan(placement.columnSpan)}`,
    gridRow: `${normalizeGridLine(placement.row ?? 1)} / span 1`,
  };
}

function getPositionStyle(
  orientation: GridraSnapGuideOrientation,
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
