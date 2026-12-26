import {
  useId,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useFloatingPosition } from "../internal/useFloatingPosition.js";
import {
  useMenuNavigation,
  type MenuItemButtonProps,
} from "../internal/useMenuNavigation.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import type { Side } from "@gridra-ui/core";
import type { MenuItem } from "../menu/menuItems.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UseDropdownMenuOptions {
  items: MenuItem[];
  onAction?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  disabled?: boolean;
  side?: Side;
  offset?: number;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  closeOnSelect?: boolean;
}

/** メニューの開閉・項目操作とキーボードフォーカスを共有する。 */
export function useDropdownMenu({
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  side = "bottom",
  offset = 0,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  closeOnSelect = true,
}: UseDropdownMenuOptions) {
  const triggerRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const portalMounted = usePortalMounted();
  const contentId = useId();

  // menuのDOMが実際に描画されている間だけ、focusの移動と位置の計測を行う。
  const visible = currentOpen && !disabled && portalMounted;

  const close = () => {
    setCurrentOpen(false);
    triggerRef.current?.focus();
  };

  const {
    enabledIds,
    safeActiveIndex: activeIndex,
    setActiveIndex,
    activateItem,
    handleMenuKeyDown,
    getItemProps: getNavigationItemProps,
  } = useMenuNavigation({
    items,
    open: visible,
    disabled,
    onAction,
    closeOnSelect,
    close,
  });

  const openMenu = () => {
    if (disabled) {
      return;
    }

    setCurrentOpen(true);
  };

  const toggleOpen = () => {
    if (currentOpen) {
      close();
    } else {
      openMenu();
    }
  };

  // anchor基準の位置計算は共通hookに寄せ、DropdownMenu本体は開閉・focus・actionに集中する。
  const { coords, resolvedSide } = useFloatingPosition({
    alignment: "start",
    anchorRef: triggerRef,
    floatingRef: menuRef,
    offset,
    open: visible,
    side,
  });

  useOverlayLayer({
    open: currentOpen,
    disabled,
    closeOnEscape,
    closeOnOutsidePress,
    contentRef: menuRef,
    triggerRef,
    close,
  });

  const handleTriggerKeyDown = (event: KeyboardEvent) => {
    if (disabled) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
      case "Enter":
      case " ": {
        event.preventDefault();
        if (!currentOpen) {
          openMenu();
        }

        break;
      }

      case "ArrowUp": {
        event.preventDefault();
        if (!currentOpen) {
          openMenu();
          setActiveIndex(Math.max(0, enabledIds.length - 1));
        }

        break;
      }

      default:
        break;
    }
  };

  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean | undefined;
    "aria-haspopup": "menu";
    onClick: (event: ReactMouseEvent<T>) => void;
    onKeyDown: (event: KeyboardEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": !disabled && currentOpen ? contentId : undefined,
    "aria-expanded": !disabled ? currentOpen : undefined,
    "aria-haspopup": "menu" as const,
    onClick: composeHandlers(props.onClick, toggleOpen),
    onKeyDown: composeHandlers(props.onKeyDown, handleTriggerKeyDown),
    ref: mergeRefs(props.ref, (element: T | null) => {
      triggerRef.current = element;
    }),
  });

  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "menu";
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
    ref: MergedRef<HTMLDivElement>;
    style: MergeProps<CSSProperties, { position: "fixed"; top: number; left: number }>;
  }> => ({
    ...props,
    id: contentId,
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

  // DropdownMenuのitemは従来どおりitemのidをDOMのidにも使う。
  const getItemProps = (
    id: string,
    props: MenuItemButtonProps = {},
  ): MenuItemButtonProps => ({
    ...getNavigationItemProps(id, props),
    id,
  });

  return {
    open: currentOpen,
    portalMounted,
    triggerRef,
    contentId,
    coords,
    resolvedSide,
    enabledIds,
    activeIndex,
    getTriggerProps,
    getContentProps,
    getItemProps,
    activateItem,
    close,
  };
}
