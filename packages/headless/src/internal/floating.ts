/* アンカーに隣接するポップアップの座標と配置方向を計算するヘルパー。 */
import { clampNumber } from "@gridra-ui/core/internal";

export type Placement = "top" | "right" | "bottom" | "left";

export interface PositionCoords {
  top: number;
  left: number;
}

/** アンカーと表示要素の矩形から、方向・間隔・揃え方に応じたビューポート座標を求める。 */
export function computeFloatingPosition(
  anchorRect: DOMRect,
  floatRect: DOMRect,
  placement: Placement,
  offset: number,
  alignment: "center" | "start" = "center",
): PositionCoords {
  if (placement === "top") {
    return {
      top: anchorRect.top - floatRect.height - offset,
      left:
        alignment === "start"
          ? anchorRect.left
          : anchorRect.left + (anchorRect.width - floatRect.width) / 2,
    };
  }

  if (placement === "right") {
    return {
      top:
        alignment === "start"
          ? anchorRect.top
          : anchorRect.top + (anchorRect.height - floatRect.height) / 2,
      left: anchorRect.right + offset,
    };
  }

  if (placement === "bottom") {
    return {
      top: anchorRect.bottom + offset,
      left:
        alignment === "start"
          ? anchorRect.left
          : anchorRect.left + (anchorRect.width - floatRect.width) / 2,
    };
  }

  return {
    top:
      alignment === "start"
        ? anchorRect.top
        : anchorRect.top + (anchorRect.height - floatRect.height) / 2,
    left: anchorRect.left - floatRect.width - offset,
  };
}

/** 画面外へのはみ出し時に試す、現在と反対の配置方向を返す。 */
function oppositePlacement(placement: Placement): Placement {
  if (placement === "top") return "bottom";

  if (placement === "bottom") return "top";

  if (placement === "left") return "right";

  return "left";
}

/** 1つの軸で、画面の両端からはみ出す長さのうち大きい方を返す。収まる時は0。 */
function getOverflow(start: number, size: number, viewportSize: number): number {
  return Math.max(0, -start, start + size - viewportSize);
}

/** アンカーから離れない範囲で、画面内に収まる位置へずらす。 */
function shiftIntoViewport(
  start: number,
  size: number,
  viewportSize: number,
  anchorStart: number,
  anchorEnd: number,
): number {
  const shifted = clampNumber(start, 0, Math.max(0, viewportSize - size));

  // アンカーが画面外へスクロールした時は、画面の端に取り残さず一緒に画面外へ出す。
  return clampNumber(shifted, anchorStart - size, anchorEnd);
}

export interface ResolveFloatingPositionInput {
  anchorRect: DOMRect;
  floatRect: DOMRect;
  placement: Placement;
  offset: number;
  alignment: "center" | "start";
  viewport: { width: number; height: number };
}

/**
 * 画面に収まる配置方向と座標を決める。
 * アンカーと並ぶ方向ではみ出す時は反対側を試し、それに直交する方向ではみ出す時は画面内へずらす。
 * 左右のどちらにも入らない狭い画面では、横に並べることを諦めて上下に置く。
 */
export function resolveFloatingPosition({
  anchorRect,
  floatRect,
  placement,
  offset,
  alignment,
  viewport,
}: ResolveFloatingPositionInput): { placement: Placement; coords: PositionCoords } {
  const isVertical = (value: Placement) => value === "top" || value === "bottom";
  const measure = (value: Placement) => {
    const coords = computeFloatingPosition(anchorRect, floatRect, value, offset, alignment);
    const overflow = isVertical(value)
      ? getOverflow(coords.top, floatRect.height, viewport.height)
      : getOverflow(coords.left, floatRect.width, viewport.width);

    return { placement: value, coords, overflow };
  };
  // はみ出しが同じなら、先に渡した方向を優先する。
  const pick = (first: Placement, second: Placement) => {
    const preferred = measure(first);
    if (preferred.overflow === 0) return preferred;

    const alternative = measure(second);

    return alternative.overflow < preferred.overflow ? alternative : preferred;
  };

  let result = pick(placement, oppositePlacement(placement));
  if (!isVertical(placement) && result.overflow > 0) {
    result = pick("bottom", "top");
  }

  const { top, left } = result.coords;

  return {
    placement: result.placement,
    coords: isVertical(result.placement)
      ? {
          top,
          left: shiftIntoViewport(left, floatRect.width, viewport.width, anchorRect.left, anchorRect.right),
        }
      : {
          top: shiftIntoViewport(top, floatRect.height, viewport.height, anchorRect.top, anchorRect.bottom),
          left,
        },
  };
}
