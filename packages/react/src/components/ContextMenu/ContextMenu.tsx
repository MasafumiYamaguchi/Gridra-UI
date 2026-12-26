import {
  isCommand,
  useContextMenu,
  type MenuItem,
} from "@gridra-ui/headless";
import {
  cloneElement,
  isValidElement,
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";
import type { DropdownMenuProps } from "../DropdownMenu/DropdownMenu.js";

export type { MenuItem } from "@gridra-ui/headless";

type ContextMenuSize = NonNullable<DropdownMenuProps["size"]>;

// HTML属性とぶつかるonChange/childrenは、menu状態とtrigger要素の意味に合わせて独自propsとして定義する。
export interface ContextMenuProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange"
> {
  children: ReactElement<Record<string, unknown>>;
  items: MenuItem[];
  onAction?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  size?: ContextMenuSize;
  minWidth?: number | string;
  maxWidth?: number | string;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePointerDown?: boolean;
  closeOnAction?: boolean;
}

// 数値はpxへ変換し、未指定と文字列指定はそのまま使う。
function toCssLength(value: number | string | undefined) {
  return typeof value === "number" ? `${value}px` : value;
}

export function ContextMenu({
  children,
  className,
  closeOnAction = true,
  closeOnEscape = true,
  closeOnOutsidePointerDown = true,
  defaultOpen = false,
  disabled = false,
  items,
  maxWidth,
  minWidth,
  onAction,
  onOpenChange,
  open,
  size = "md",
  style,
  ...props
}: ContextMenuProps) {
  const {
    currentOpen,
    portalMounted,
    targetRef,
    enabledIds,
    safeActiveIndex,
    getTargetProps,
    getMenuProps,
    getItemProps,
  } = useContextMenu({
    items,
    onAction,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    closeOnEscape,
    closeOnOutsidePointerDown,
    closeOnAction,
  });
  const triggerElement = children;
  const targetProps = getTargetProps<HTMLElement>(
    isValidElement(children)
      ? { ...children.props, ref: getChildRef<HTMLElement>(children) }
      : {},
  );
  const portalTheme = usePortalTheme(
    targetRef,
    undefined,
    currentOpen && !disabled && portalMounted,
  );
  const menuClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-context-menu",
    "gridra-dropdown-menu",
    `gridra-dropdown-menu--${size}`,
    className,
  );

  // menuの位置（top/left）はgetMenuPropsが付けるため、ここではtheme・利用者style・幅の変数だけを組み立てる。
  const menuStyle = useMemo(
    () =>
      ({
        ...portalTheme.style,
        ...style,
        // min/max幅は任意値なのでCSS変数でtheme側へ渡し、classの種類を増やさない。
        "--gridra-dropdown-menu-min-width": toCssLength(minWidth),
        "--gridra-dropdown-menu-max-width": toCssLength(maxWidth),
      }) as CSSProperties,
    [portalTheme.style, minWidth, maxWidth, style],
  );
  const portalTarget = getPortalTarget();

  if (!isValidElement(children)) {
    return null;
  }

  return (
    <>
      {cloneElement(triggerElement, targetProps)}
      {currentOpen && !disabled && portalMounted && portalTarget
        ? createPortal(
            <div
              {...getMenuProps({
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

                const isActive = enabledIds[safeActiveIndex] === item.id;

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
