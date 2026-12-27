import {
  useId,
  useRef,
  type HTMLAttributes,
  type Ref,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { Side } from "@gridra-ui/core";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useCloseFromContent } from "../internal/useCloseFromContent.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import { useFloatingPosition } from "../internal/useFloatingPosition.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UsePopoverOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  side?: Side;
  /** アンカー要素とポップオーバーの間隔(px)。既定値は0。 */
  offset?: number;
}

/** 開閉、外側クリック、Escape、構造上の配置を管理する。 */
export function usePopover({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  side = "bottom",
  offset = 0,
}: UsePopoverOptions = {}) {
  // triggerはクリックで開閉するアンカー要素として扱う。
  const anchorRef = useRef<HTMLElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const portalMounted = usePortalMounted();
  const popoverId = useId();

  const visible = currentOpen && !disabled && portalMounted;

  // アンカーとPopoverの実寸から、はみ出しを考慮した座標・向きを求める。
  const { coords, resolvedSide } = useFloatingPosition({
    anchorRef,
    floatingRef: popoverRef,
    offset,
    open: visible,
    side,
  });

  // 外側を押した時は、押した先へfocusが移るため、triggerへ戻さずに閉じる。
  const dismiss = () => setCurrentOpen(false);

  const { close, closeByEscape } = useCloseFromContent({
    open: currentOpen,
    visible,
    triggerRef: anchorRef,
    dismiss,
  });

  useOverlayLayer({
    open: currentOpen,
    disabled,
    closeOnEscape,
    closeOnOutsidePress,
    contentRef: popoverRef,
    triggerRef: anchorRef,
    close: dismiss,
    closeByEscape,
  });

  const toggleOpen = () => {
    if (disabled) {
      return;
    }

    setCurrentOpen(!currentOpen);
  };

  // 元のイベントやrefを壊さず、Popover用の処理をアンカーへ合成する。
  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean | undefined;
    onClick: (event: ReactMouseEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": !disabled && currentOpen ? popoverId : undefined,
    "aria-expanded": !disabled ? currentOpen : undefined,
    onClick: composeHandlers(props.onClick, toggleOpen),
    ref: mergeRefs(props.ref, (element: T | null) => {
      anchorRef.current = element;
    }),
  });

  /**
   * Popover本体へ渡すprops。
   * `position: fixed` と `top` / `left` は計測した座標を画面へ反映するための構造的なCSSなので、
   * 見た目を持たないheadless側で付与し、利用側の `style` より優先する。
   */
  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    ref: MergedRef<HTMLDivElement>;
    style: MergeProps<CSSProperties, { position: "fixed"; top: number; left: number }>;
  }> => ({
    ...props,
    id: popoverId,
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      popoverRef.current = element;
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
