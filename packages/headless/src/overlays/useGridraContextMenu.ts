import {
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type Ref,
  type CSSProperties,
} from "react";
import { clampNumber } from "@gridra-ui/core";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useMenuNavigation } from "../internal/useMenuNavigation.js";
import { useFloatingUpdates } from "../internal/useFloatingUpdates.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import type { GridraDropdownMenuItem } from "../menu/menuItems.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UseGridraContextMenuOptions {
  items: GridraDropdownMenuItem[];
  onAction?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePointerDown?: boolean;
  closeOnAction?: boolean;
}

/** 右クリック・キーボード起動とメニュー内の操作を管理する。 */
export function useGridraContextMenu({
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  closeOnEscape = true,
  closeOnOutsidePointerDown = true,
  closeOnAction = true,
}: UseGridraContextMenuOptions) {
  const targetRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  // 開いたまま別の場所を右クリックした時も位置を計算し直せるよう、起点はstateで持つ。
  const [origin, setOrigin] = useState({ top: 0, left: 0 });
  const [coords, setCoords] = useState({ top: -9999, left: -9999 });
  const portalMounted = usePortalMounted();
  const menuId = useId();

  // menuのDOMが実際に描画されている間だけ、focusの移動と位置の計測を行う。
  const visible = currentOpen && !disabled && portalMounted;

  // Context menuを閉じた後はtriggerへfocusを戻し、キーボード操作の復帰先を失わないようにする。
  const close = () => {
    setCurrentOpen(false);
    targetRef.current?.focus();
  };

  const {
    enabledIds,
    safeActiveIndex,
    setActiveIndex,
    activateItem,
    handleMenuKeyDown,
    getItemProps,
  } = useMenuNavigation({
    items,
    open: visible,
    disabled,
    onAction,
    closeOnAction,
    close,
  });

  useOverlayLayer({
    open: currentOpen,
    disabled,
    closeOnEscape,
    closeOnOutsidePointerDown,
    contentRef: menuRef,
    triggerRef: targetRef,
    close,
  });

  useFloatingUpdates(visible, menuRef, () => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }

    const menuRect = menu.getBoundingClientRect();
    // 右クリック位置を起点にしつつ、menu全体がviewport内に残るように座標を丸める。
    const left = clampNumber(
      origin.left,
      0,
      Math.max(0, window.innerWidth - menuRect.width),
    );
    const top = clampNumber(
      origin.top,
      0,
      Math.max(0, window.innerHeight - menuRect.height),
    );

    setCoords((previous) =>
      previous.top === top && previous.left === left ? previous : { top, left },
    );
  });

  const openAt = (clientX: number, clientY: number) => {
    if (disabled) {
      return;
    }

    setOrigin({ top: clientY, left: clientX });
    setActiveIndex(0);
    setCurrentOpen(true);
  };

  const handleContextMenu = (event: ReactMouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    openAt(event.clientX, event.clientY);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (disabled) {
      return;
    }

    const isContextMenuKey = event.key === "ContextMenu";
    const isShiftF10 = event.key === "F10" && event.shiftKey;

    if (isContextMenuKey || isShiftF10) {
      event.preventDefault();
      const target = targetRef.current;
      if (target) {
        const rect = target.getBoundingClientRect();
        // キーボード起動ではポインタ座標がないため、triggerの左下をmenu起点にする。
        openAt(rect.left, rect.bottom);
      }
    }
  };

  const getTargetProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean | undefined;
    "aria-haspopup": "menu";
    onContextMenu: (event: ReactMouseEvent<T>) => void;
    onKeyDown: (event: KeyboardEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": currentOpen && !disabled ? menuId : undefined,
    "aria-expanded": !disabled ? currentOpen : undefined,
    "aria-haspopup": "menu" as const,
    onContextMenu: composeHandlers(props.onContextMenu, handleContextMenu),
    onKeyDown: composeHandlers(props.onKeyDown, handleKeyDown),
    ref: mergeRefs(props.ref, (element: T | null) => {
      targetRef.current = element;
    }),
  });

  const getMenuProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "menu";
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
    ref: MergedRef<HTMLDivElement>;
    style: MergeProps<CSSProperties, { position: "fixed"; top: number; left: number }>;
  }> => ({
    ...props,
    id: menuId,
    role: "menu" as const,
    onKeyDown: composeHandlers(props.onKeyDown, handleMenuKeyDown),
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      menuRef.current = element;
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
    targetRef,
    menuId,
    coords,
    enabledIds,
    safeActiveIndex,
    getTargetProps,
    getMenuProps,
    getItemProps,
    activateItem,
    close,
    openAt,
  };
}
