import {
  isCommand,
  useContextMenu,
  type MenuItem,
} from "@gridra-ui/headless";
import {
  cloneElement,
  isValidElement,
  useMemo,
  type HTMLAttributes,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { getLayerStyle } from "../../internal/layerStyle.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";
import type { DropdownMenuProps } from "../DropdownMenu/DropdownMenu.js";

export type { MenuItem } from "@gridra-ui/headless";

type ContextMenuSize = NonNullable<DropdownMenuProps["size"]>;

// HTML属性とぶつかるonChange/childrenは、menu状態とtrigger要素の意味に合わせて独自propsとして定義する。
// HTML属性のonSelectは文字の選択で呼ばれる。項目のonSelectと取り違えないように外す。
export interface ContextMenuProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange" | "onSelect"
> {
  children: ReactElement<Record<string, unknown>>;
  items: MenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  size?: ContextMenuSize;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  closeOnSelect?: boolean;
}

export function ContextMenu({
  children,
  className,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  closeOnSelect = true,
  defaultOpen = false,
  disabled = false,
  items,
  onOpenChange,
  open,
  size = "md",
  style,
  ...props
}: ContextMenuProps) {
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    enabledIds,
    activeIndex,
    getTriggerProps,
    getContentProps,
    getItemProps,
  } = useContextMenu({
    items,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    closeOnEscape,
    closeOnOutsidePress,
    closeOnSelect,
  });
  const triggerElement = children;
  const targetProps = getTriggerProps<HTMLElement>(
    isValidElement(children)
      ? { ...children.props, ref: getChildRef<HTMLElement>(children) }
      : {},
  );
  const portalTheme = usePortalTheme(
    triggerRef,
    undefined,
    isOpen && !disabled && portalMounted,
  );
  const menuClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-context-menu",
    "gridra-dropdown-menu",
    `gridra-dropdown-menu--${size}`,
    className,
  );

  // menuの位置（top/left）はgetContentPropsが付けるため、ここではthemeと利用者のstyleだけを組み立てる。
  const menuStyle = useMemo(
    () =>
      getLayerStyle(
        portalTheme.style,
        style,
        "--gridra-dropdown-menu-max-width",
        ["--gridra-dropdown-menu-min-width"],
      ),
    [portalTheme.style, style],
  );
  const portalTarget = getPortalTarget();

  if (!isValidElement(children)) {
    return null;
  }

  return (
    <>
      {cloneElement(triggerElement, targetProps)}
      {isOpen && !disabled && portalMounted && portalTarget
        ? createPortal(
            <div
              {...getContentProps({
                ...props,
                className: menuClassName,
                style: menuStyle,
              })}
            >
              {items.map((item, index) => {
                if (!isCommand(item)) {
                  return (
                    <div
                      className="gridra-dropdown-menu__separator"
                      key={item.id ?? `sep-${index}`}
                      role="separator"
                    />
                  );
                }

                const isActive = enabledIds[activeIndex] === item.id;

                return (
                  <button
                    {...getItemProps(item.id)}
                    className={cx(
                      "gridra-dropdown-menu__item",
                      item.disabled && "gridra-dropdown-menu__item--disabled",
                      item.destructive &&
                        "gridra-dropdown-menu__item--destructive",
                      isActive && "gridra-dropdown-menu__item--active",
                    )}

                    key={item.id}
                  >
                    <span className="gridra-dropdown-menu__item-label">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>,
            portalTarget,
          )
        : null}
    </>
  );
}
