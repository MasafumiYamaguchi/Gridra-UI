/* ポップアップの実寸とアンカー位置を測り、表示方向と座標を管理するヘルパー。 */
import { useState, type RefObject } from "react";
import type { Side } from "@gridra-ui/core";
import {
  resolveFloatingPosition,
  type PositionCoords,
} from "./floating.js";
import { useFloatingUpdates } from "./useFloatingUpdates.js";

export interface UseFloatingPositionOptions<TSide extends Side> {
  open: boolean;
  disabled?: boolean;
  side: TSide;
  offset: number;
  alignment?: "center" | "start";
  anchorRef: RefObject<HTMLElement | null>;
  floatingRef: RefObject<HTMLElement | null>;
}

export interface UseFloatingPositionResult<TSide extends Side> {
  resolvedSide: TSide;
  coords: PositionCoords;
}

const HIDDEN_COORDS: PositionCoords = { top: -9999, left: -9999 };

/** 表示中は座標を更新し続け、画面に収まらない時は配置方向の変更とずらしで収める。 */
export function useFloatingPosition<TSide extends Side>({
  alignment = "center",
  anchorRef,
  disabled = false,
  floatingRef,
  offset,
  open,
  side,
}: UseFloatingPositionOptions<TSide>): UseFloatingPositionResult<TSide> {
  const [measured, setMeasured] = useState({
    requested: side,
    resolved: side,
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
      side,
      offset,
      alignment,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    const resolved = next.side as TSide;

    setMeasured((previous) =>
      previous.requested === side &&
      previous.resolved === resolved &&
      previous.coords.top === next.coords.top &&
      previous.coords.left === next.coords.left
        ? previous
        : { requested: side, resolved, coords: next.coords },
    );
  });

  return {
    // 指定が変わった直後は、以前の指定に対する計測結果を使わない。
    resolvedSide:
      measured.requested === side ? measured.resolved : side,
    coords: measured.coords,
  };
}
