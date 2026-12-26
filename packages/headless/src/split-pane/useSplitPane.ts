import {
  useRef,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type Ref,
} from "react";
import { useStateWithReset } from "../internal/useStateWithReset.js";
import type { Orientation } from "@gridra-ui/core";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import {
  clampSize,
  clampSizeInPair,
  normalizeSizes,
  sumBeforeIndex,
} from "./splitPaneSizing.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";
import {
  DEFAULT_SPLIT_PANE_MAX_SIZE,
  DEFAULT_SPLIT_PANE_MIN_SIZE,
  DEFAULT_SPLIT_PANE_SIZE,
} from "./splitPaneDefaults.js";

export interface UseSplitPaneOptions {
  orientation?: Orientation;
  paneCount?: number;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
  /** 各paneの割合 (%)。paneと違う数を渡した時は使わない。 */
  sizes?: number[];
  defaultSizes?: number[];
  /** 2paneでは先頭のpane、3paneではすべてのpaneの最小の割合。maxSizeも同じ。 */
  minSize?: number;
  maxSize?: number;
  onSizesChange?: (next: number[], previous: number[]) => void;
}

const KEYBOARD_STEP = 2;

const FALLBACK_SIZES: Record<number, number[]> = {
  2: [DEFAULT_SPLIT_PANE_SIZE, 100 - DEFAULT_SPLIT_PANE_SIZE],
  3: [30, 40, 30],
};

// 矢印キーごとの割合の増減。キー入力のたびに生成しないようモジュール定数にする。
const KEYBOARD_DELTA_BY_KEY: Record<string, number> = {
  ArrowLeft: -KEYBOARD_STEP,
  ArrowUp: -KEYBOARD_STEP,
  ArrowRight: KEYBOARD_STEP,
  ArrowDown: KEYBOARD_STEP,
};

/** paneの割合とポインター・キーボードによる境界操作を管理する。 */
export function useSplitPane({
  paneCount: rawPaneCount = 2,
  orientation = "horizontal",
  sizes,
  defaultSizes,
  minSize = DEFAULT_SPLIT_PANE_MIN_SIZE,
  maxSize = DEFAULT_SPLIT_PANE_MAX_SIZE,
  onSizesChange,
  onKeyDown,
}: UseSplitPaneOptions = {}) {
  // コンテナの実寸はポインター座標を割合へ変換するために参照する。
  const containerRef = useRef<HTMLDivElement>(null);
  // どのseparatorをドラッグ中かを再描画なしで追跡する。
  const draggingSeparatorIndexRef = useRef<number | null>(null);
  // pane数は2〜3に制限する。不足時は空paneを描画し、超過分の切り詰めは呼び出し側(react)が行う。
  const paneCount = Number.isFinite(rawPaneCount)
    ? Math.min(Math.max(2, Math.floor(rawPaneCount)), 3)
    : 2;
  const normalize = (values: number[]) =>
    normalizeSizes(values, paneCount, minSize, maxSize);
  const matchesPanes = (values: number[] | undefined): values is number[] =>
    values?.length === paneCount;
  // pane数が変わったら、違う数のために決めた割合は使わず、既定値へ戻す。
  const [storedSizes, setStoredSizes] = useStateWithReset(
    matchesPanes(defaultSizes) ? defaultSizes : FALLBACK_SIZES[paneCount],
    paneCount,
  );
  const isControlled = matchesPanes(sizes);
  const currentSizes = normalize(isControlled ? sizes : storedSizes);

  const clampLeftSize = (value: number, pairTotal: number) =>
    paneCount === 2
      ? clampSize(value, minSize, maxSize)
      : clampSizeInPair(value, pairTotal, minSize, maxSize);

  // 入力経路を問わず、隣接paneの更新と同値判定を一か所で行う。
  const resizeAdjacentPanes = (separatorIndex: number, nextLeft: number) => {
    const nextSizes = [...currentSizes];
    const pairTotal =
      currentSizes[separatorIndex] + currentSizes[separatorIndex + 1];
    nextSizes[separatorIndex] = nextLeft;
    nextSizes[separatorIndex + 1] = pairTotal - nextLeft;
    const normalized = normalize(nextSizes);
    if (normalized.some((value, index) => value !== currentSizes[index])) {
      if (!isControlled) setStoredSizes(normalized);
      onSizesChange?.(normalized, currentSizes);
    }
  };

  const updateSizeFromPointer = (
    separatorIndex: number,
    event: { clientX: number; clientY: number },
  ) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    // コンテナ左端または上端からの距離を、orientationに応じて割合へ変換する。
    const rect = container.getBoundingClientRect();
    const rawPercent =
      orientation === "horizontal"
        ? ((event.clientX - rect.left) / rect.width) * 100
        : ((event.clientY - rect.top) / rect.height) * 100;

    if (!Number.isFinite(rawPercent)) {
      return;
    }

    // 隣接する2paneの合計を保ったまま、境界の左右だけを更新する。
    const previousSum = sumBeforeIndex(currentSizes, separatorIndex);
    const pairTotal =
      currentSizes[separatorIndex] + currentSizes[separatorIndex + 1];
    resizeAdjacentPanes(
      separatorIndex,
      clampLeftSize(rawPercent - previousSum, pairTotal),
    );
  };

  const beginDrag = (
    separatorIndex: number,
    event: { clientX: number; clientY: number },
  ) => {
    draggingSeparatorIndexRef.current = separatorIndex;
    updateSizeFromPointer(separatorIndex, event);
  };

  // ドラッグ中のseparatorだけが移動を反映する。
  const moveDrag = (
    separatorIndex: number,
    event: { clientX: number; clientY: number },
  ) => {
    if (draggingSeparatorIndexRef.current !== separatorIndex) {
      return;
    }

    updateSizeFromPointer(separatorIndex, event);
  };

  const endDrag = () => {
    draggingSeparatorIndexRef.current = null;
  };

  // separatorのaria-valuenowには、コンテナ先頭からの累積割合を使用する。
  const getSeparatorValue = (separatorIndex: number) =>
    Math.round(sumBeforeIndex(currentSizes, separatorIndex + 1));

  const getSeparatorProps = (
    separatorIndex: number,
    props: HTMLAttributes<HTMLDivElement> = {},
  ): HTMLAttributes<HTMLDivElement> => {
    if (
      !Number.isInteger(separatorIndex) ||
      separatorIndex < 0 ||
      separatorIndex >= paneCount - 1
    )
      return {
        ...props,
        role: "separator",
        tabIndex: -1,
        "aria-disabled": true,
      };

    return {
      ...props,
      "aria-orientation": orientation,
      "aria-valuemax": 100,
      "aria-valuemin": 0,
      "aria-valuenow": getSeparatorValue(separatorIndex),
      "onKeyDown": composeHandlers(props.onKeyDown, (event) => {
        // 利用側が処理済みのキー操作に、リサイズ処理を重ねない。
        onKeyDown?.(event);
        if (event.defaultPrevented) {
          return;
        }

        const current = currentSizes[separatorIndex];
        const pairTotal = current + currentSizes[separatorIndex + 1];

        const delta = KEYBOARD_DELTA_BY_KEY[event.key];
        // Home/End は端へ、矢印キーは現在値からの相対移動で目標値を決める。
        let requested: number | undefined;
        if (event.key === "Home") {
          requested = minSize;
        } else if (event.key === "End") {
          requested = maxSize;
        } else if (delta !== undefined) {
          requested = current + delta;
        }
        if (requested === undefined) {
          return;
        }

        resizeAdjacentPanes(
          separatorIndex,
          clampLeftSize(requested, pairTotal),
        );
        event.preventDefault();
      }),
      "onPointerDown": composeHandlers(props.onPointerDown, (event) => {
        event.preventDefault();
        // separator外へ移動してもドラッグを継続できるようpointerをcaptureする。
        if (typeof event.currentTarget.setPointerCapture === "function") {
          event.currentTarget.setPointerCapture(event.pointerId);
        }

        beginDrag(separatorIndex, event);
      }),
      "onPointerMove": composeHandlers(props.onPointerMove, (event) => {
        moveDrag(separatorIndex, event);
      }),
      "onPointerUp": composeHandlers(props.onPointerUp, endDrag),
      "onLostPointerCapture": composeHandlers(props.onLostPointerCapture, endDrag),
      "onPointerCancel": composeHandlers(props.onPointerCancel, endDrag),
      "onMouseDown": composeHandlers(props.onMouseDown, (event) => {
        event.preventDefault();
        beginDrag(separatorIndex, event);
      }),
      "onMouseMove": composeHandlers(props.onMouseMove, (event) => {
        moveDrag(separatorIndex, event);
      }),
      "onMouseUp": composeHandlers(props.onMouseUp, endDrag),
      "role": "separator",
      "tabIndex": 0,
    };
  };

  const getContainerProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }, {
    ref: MergedRef<HTMLDivElement>;
  }> => ({
    ...props,
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      containerRef.current = element;
    }),
  });

  return {
    paneCount,
    sizes: currentSizes,
    getSeparatorValue,
    getSeparatorProps,
    getContainerProps,
  };
}
