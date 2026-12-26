import {
  useId,
  useRef,
  type HTMLAttributes,
  type Ref,
  type FocusEvent as ReactFocusEvent,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { Side } from "@gridra-ui/core";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useCloseFromContent } from "../internal/useCloseFromContent.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { useFloatingPosition } from "../internal/useFloatingPosition.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import { useTimer } from "../internal/useTimer.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UseHoverCardOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  /** hover/focusしてからカードを表示するまでの待ち時間(ミリ秒)。既定値は120。 */
  openDelay?: number;
  /** leave/blurしてからカードを閉じるまでの待ち時間(ミリ秒)。既定値は120。 */
  closeDelay?: number;
  disabled?: boolean;
  closeOnEscape?: boolean;
  side?: Side;
  /** アンカー要素とカードの間隔(px)。既定値は0。 */
  offset?: number;
}

/** hover/focusの移動、遅延開閉と配置を管理する。 */
export function useHoverCard({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 120,
  closeDelay = 120,
  disabled = false,
  closeOnEscape = true,
  side = "bottom",
  offset = 0,
}: UseHoverCardOptions = {}) {
  const anchorRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const showTimer = useTimer();
  const hideTimer = useTimer();
  // open が渡された場合は controlled、未指定の場合は defaultOpen を初期値にした uncontrolled として扱う。
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const portalMounted = usePortalMounted();
  const cardId = useId();

  // hover/focus の出入りが短時間に連続しても古い show/hide 処理が残らないよう、両方のタイマーを解除する。
  const clearTimers = () => {
    showTimer.clear();
    hideTimer.clear();
  };

  const visible = currentOpen && !disabled && portalMounted;

  // アンカーとカードの位置・サイズから表示座標を計算する。
  const { coords, resolvedSide } = useFloatingPosition({
    anchorRef,
    floatingRef: cardRef,
    offset,
    open: visible,
    side,
  });

  // 表示開始はhover/focus共通の入口にし、delay中に状態がぶつからないようtimerを一本化する。
  const startShow = () => {
    if (disabled) {
      return;
    }

    clearTimers();
    showTimer.start(() => setCurrentOpen(true), openDelay);
  };

  // 非表示もmouse/focusの両方から呼ばれるため、即閉じせずcloseDelayで操作の揺れを吸収する。
  const startHide = () => {
    clearTimers();
    hideTimer.start(() => setCurrentOpen(false), closeDelay);
  };

  // Escapeやcloseなど明示的な閉じ操作ではdelayを待たず、残っているtimerも同時に破棄する。
  const dismiss = () => {
    clearTimers();
    setCurrentOpen(false);
  };

  const { close, closeByEscape } = useCloseFromContent({
    open: currentOpen,
    visible,
    triggerRef: anchorRef,
    dismiss,
    // triggerのfocusで開き直しが予約されるため取り消す。
    onFocusReturn: clearTimers,
  });

  // カード内へ入った時はhideだけを止め、すでに予約されたshowはclearTimers側で管理する。
  const cancelHide = hideTimer.clear;

  useOverlayLayer({
    open: currentOpen,
    disabled,
    closeOnEscape,
    contentRef: cardRef,
    triggerRef: anchorRef,
    close: dismiss,
    closeByEscape,
  });

  // focus がアンカーとカードの間を移動しただけの場合は HoverCard を閉じない。
  // relatedTarget が DOM Node でない場合もあるため、contains の前に型を確認する。
  const isWithinHoverCard = (target: EventTarget | null) => {
    if (!(target instanceof Node)) {
      return false;
    }

    return (
      anchorRef.current?.contains(target) === true ||
      cardRef.current?.contains(target) === true
    );
  };

  // アンカーとカードで共通のblur処理。移動先がどちらかの内部なら操作継続中として閉じない。
  const handleBlur = (event: ReactFocusEvent<HTMLElement>) => {
    if (isWithinHoverCard(event.relatedTarget)) {
      cancelHide();

      return;
    }

    startHide();
  };

  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean | undefined;
    "aria-haspopup": "dialog";
    onBlur: (event: ReactFocusEvent<T>) => void;
    onFocus: (event: ReactFocusEvent<T>) => void;
    onMouseEnter: (event: ReactMouseEvent<T>) => void;
    onMouseLeave: (event: ReactMouseEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": !disabled && currentOpen ? cardId : undefined,
    "aria-expanded": !disabled ? currentOpen : undefined,
    "aria-haspopup": "dialog" as const,
    onBlur: composeHandlers(props.onBlur, handleBlur),
    onFocus: composeHandlers(props.onFocus, startShow),
    onMouseEnter: composeHandlers(props.onMouseEnter, startShow),
    onMouseLeave: composeHandlers(props.onMouseLeave, startHide),
    ref: mergeRefs(props.ref, (element: T | null) => {
      anchorRef.current = element;
    }),
  });

  /**
   * カード本体へ渡すprops。
   * `position: fixed` と `top` / `left` は計測した座標を画面へ反映するための構造的なCSSなので、
   * 見た目を持たないheadless側で付与し、利用側の `style` より優先する。
   */
  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "dialog";
    onBlur: (event: ReactFocusEvent<HTMLDivElement>) => void;
    onFocus: (event: ReactFocusEvent<HTMLDivElement>) => void;
    onMouseEnter: (event: ReactMouseEvent<HTMLDivElement>) => void;
    onMouseLeave: (event: ReactMouseEvent<HTMLDivElement>) => void;
    ref: MergedRef<HTMLDivElement>;
    style: MergeProps<CSSProperties, { position: "fixed"; top: number; left: number }>;
  }> => ({
    ...props,
    id: cardId,
    role: "dialog" as const,
    onFocus: composeHandlers(props.onFocus, cancelHide),
    onBlur: composeHandlers(props.onBlur, handleBlur),
    onMouseEnter: composeHandlers(props.onMouseEnter, cancelHide),
    onMouseLeave: composeHandlers(props.onMouseLeave, startHide),
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      cardRef.current = element;
    }),
    style: {
      ...props.style,
      position: "fixed" as const,
      top: coords.top,
      left: coords.left,
    },
  });

  return {
    open: currentOpen,
    portalMounted,
    triggerRef: anchorRef,
    resolvedSide,
    getTriggerProps,
    getContentProps,
    close,
  };
}
