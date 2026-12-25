import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type Ref,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useFloatingPosition } from "../internal/useFloatingPosition.js";
import type { Placement } from "../internal/floating.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UseGridraTooltipOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  /** hover/focusしてからTooltipを表示するまでの待ち時間(ミリ秒)。既定値は120。 */
  showDelay?: number;
  disabled?: boolean;
  placement?: Placement;
  /** アンカー要素とTooltipの間隔(px)。既定値は0。 */
  offset?: number;
}

/** 遅延表示とhover/focusの意味属性を提供する。 */
export function useGridraTooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  showDelay = 120,
  disabled = false,
  placement = "top",
  offset = 0,
}: UseGridraTooltipOptions = {}) {
  // childrenはTooltipを表示するきっかけとなるアンカー要素として扱う。
  const anchorRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const [portalMounted, setPortalMounted] = useState(false);
  const tooltipId = useId();

  useEffect(() => {
    // documentが使えるクライアント側でのみPortalを許可する。
    setPortalMounted(true);

    return () => {
      // 表示待ちのまま破棄された場合に、遅延コールバックがstateを更新しないようにする。
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  // アンカーとTooltipの実寸から、画面内に収まる座標と向きを求める。
  const { coords, resolvedPlacement } = useFloatingPosition({
    anchorRef,
    disabled,
    floatingRef: tooltipRef,
    offset,
    open: currentOpen,
    placement,
  });

  const openWithDelay = () => {
    if (disabled) {
      return;
    }

    if (openTimerRef.current !== null) {
      // hoverとfocusが連続しても、表示タイマーを重複させない。
      window.clearTimeout(openTimerRef.current);
    }

    openTimerRef.current = window.setTimeout(
      () => {
        setCurrentOpen(true);
        openTimerRef.current = null;
      },
      Math.max(0, showDelay),
    );
  };

  const close = () => {
    // 表示前に離れた場合は待機タイマーも取り消す。
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }

    setCurrentOpen(false);
  };

  /**
   * トリガー要素へ展開するprops。
   * hover/focusで `showDelay` 後に表示し、leave/blurで閉じる。
   * 表示中は既存の `aria-describedby` にTooltipのidを連結し、`ref` でアンカー要素を取得する。
   * 利用側が渡したイベントハンドラと `ref` は上書きせず合成される。
   */
  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-describedby": string | undefined;
    onBlur: (event: ReactFocusEvent<T>) => void;
    onFocus: (event: ReactFocusEvent<T>) => void;
    onMouseEnter: (event: ReactMouseEvent<T>) => void;
    onMouseLeave: (event: ReactMouseEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-describedby":
      !disabled && currentOpen
        ? [props["aria-describedby"], tooltipId].filter(Boolean).join(" ")
        : props["aria-describedby"],
    onMouseEnter: composeHandlers(props.onMouseEnter, openWithDelay),
    onMouseLeave: composeHandlers(props.onMouseLeave, close),
    onFocus: composeHandlers(props.onFocus, openWithDelay),
    onBlur: composeHandlers(props.onBlur, close),
    ref: mergeRefs(props.ref, (element: T | null) => {
      anchorRef.current = element;
    }),
  });

  /**
   * Tooltip本体へ渡すprops。
   * `position: fixed` と `top` / `left` は計測した座標を画面へ反映するための構造的なCSSなので、
   * 見た目を持たないheadless側で付与し、利用側の `style` より優先する。
   */
  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "tooltip";
    ref: MergedRef<HTMLDivElement>;
    style: MergeProps<CSSProperties, { position: "fixed"; top: number; left: number }>;
  }> => ({
    ...props,
    id: tooltipId,
    role: "tooltip" as const,
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      tooltipRef.current = element;
    }),
    style: {
      ...props.style,
      position: "fixed" as const,
      top: coords.top,
      left: coords.left,
    },
  });

  return {
    currentOpen,
    portalMounted,
    anchorRef,
    resolvedPlacement,
    getTriggerProps,
    getContentProps,
    close,
  };
}
