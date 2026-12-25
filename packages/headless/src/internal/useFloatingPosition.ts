/* ポップアップの実寸とアンカー位置を測り、表示方向と座標を管理するヘルパー。 */
import { useEffect, useState, type RefObject } from "react";
import { useClientLayoutEffect } from "./useClientLayoutEffect.js";
import {
  computeFloatingPosition,
  isOutOfViewport,
  oppositePlacement,
  type Placement,
  type PositionCoords,
} from "./floating.js";

export interface UseFloatingPositionOptions<TPlacement extends Placement> {
  open: boolean;
  disabled?: boolean;
  placement: TPlacement;
  offset: number;
  alignment?: "center" | "start";
  anchorRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
}

export interface UseFloatingPositionResult<TPlacement extends Placement> {
  resolvedPlacement: TPlacement;
  coords: PositionCoords;
}

const HIDDEN_COORDS: PositionCoords = { top: -9999, left: -9999 };

/** 表示中は描画・リサイズ・スクロールに合わせて座標を更新し、画面外なら反対方向の配置を試す。 */
export function useFloatingPosition<TPlacement extends Placement>({
  alignment = "center",
  anchorRef,
  disabled = false,
  floatingRef,
  offset,
  open,
  placement,
}: UseFloatingPositionOptions<TPlacement>): UseFloatingPositionResult<TPlacement> {
  const [resolvedPlacement, setResolvedPlacement] =
    useState<TPlacement>(placement);
  const [coords, setCoords] = useState(HIDDEN_COORDS);

  useEffect(() => {
    setResolvedPlacement(placement);
  }, [placement]);

  // Portalの初回mountと継承トークン変更でも、描画後の実寸を再計測する。
  // 内容やテーマの変化で実寸が変わる契機を依存配列で網羅できないため、依存配列を省いて毎レンダー計測する。
  // 座標が同じときは前回の値を返すので、再計測で再レンダーが連鎖することはない。
  useClientLayoutEffect(() => {
    if (!open || disabled) {
      return;
    }

    const updatePosition = () => {
      const anchor = anchorRef.current;
      const floating = floatingRef.current;
      if (!anchor || !floating) {
        return;
      }

      const anchorRect = anchor.getBoundingClientRect();
      const floatingRect = floating.getBoundingClientRect();
      const initial = computeFloatingPosition(
        anchorRect,
        floatingRect,
        placement,
        offset,
        alignment,
      );
      let nextPlacement = placement;
      let nextCoords = initial;

      if (isOutOfViewport(initial, floatingRect)) {
        nextPlacement = oppositePlacement(placement) as TPlacement;
        nextCoords = computeFloatingPosition(
          anchorRect,
          floatingRect,
          nextPlacement,
          offset,
          alignment,
        );
      }

      setResolvedPlacement(nextPlacement);
      setCoords((previous) =>
        previous.top === nextCoords.top && previous.left === nextCoords.left
          ? previous
          : nextCoords,
      );
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  });

  return { resolvedPlacement, coords };
}
