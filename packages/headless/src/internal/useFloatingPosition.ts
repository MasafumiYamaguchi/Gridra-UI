/* ポップアップの実寸とアンカー位置を測り、表示方向と座標を管理するヘルパー。 */
import { useState, type RefObject } from "react";
import {
  resolveFloatingPosition,
  type Placement,
  type PositionCoords,
} from "./floating.js";
import { useFloatingUpdates } from "./useFloatingUpdates.js";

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

/** 表示中は座標を更新し続け、画面に収まらない時は配置方向の変更とずらしで収める。 */
export function useFloatingPosition<TPlacement extends Placement>({
  alignment = "center",
  anchorRef,
  disabled = false,
  floatingRef,
  offset,
  open,
  placement,
}: UseFloatingPositionOptions<TPlacement>): UseFloatingPositionResult<TPlacement> {
  const [measured, setMeasured] = useState({
    requested: placement,
    resolved: placement,
    coords: HIDDEN_COORDS,
  });

  useFloatingUpdates(open && !disabled, floatingRef, () => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!anchor || !floating) {
      return;
    }

    const next = resolveFloatingPosition({
      anchorRect: anchor.getBoundingClientRect(),
      floatRect: floating.getBoundingClientRect(),
      placement,
      offset,
      alignment,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    const resolved = next.placement as TPlacement;

    setMeasured((previous) =>
      previous.requested === placement &&
      previous.resolved === resolved &&
      previous.coords.top === next.coords.top &&
      previous.coords.left === next.coords.left
        ? previous
        : { requested: placement, resolved, coords: next.coords },
    );
  });

  return {
    // 指定が変わった直後は、以前の指定に対する計測結果を使わない。
    resolvedPlacement:
      measured.requested === placement ? measured.resolved : placement,
    coords: measured.coords,
  };
}
