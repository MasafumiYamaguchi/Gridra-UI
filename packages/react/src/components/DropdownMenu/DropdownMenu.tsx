import {
  isCommand,
  useDropdownMenu,
  type MenuItem,
  type Side,
  type ComponentSize,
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
import { getLayerStyle } from "../../internal/layerStyle.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";

export type {
  MenuCommandItem,
  MenuItem,
  MenuSeparatorItem,
} from "@gridra-ui/headless";

type DropdownMenuSize = ComponentSize;

// HTML属性のonChangeはmenu状態と紛らわしいため外す。中身はitemsで決まるためchildrenは受け取らない。
// HTML属性のonSelectは文字の選択で呼ばれる。項目のonSelectと取り違えないように外す。
export interface DropdownMenuProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange" | "onSelect"
> {
  trigger: ReactElement<Record<string, unknown>>;
  items: MenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  side?: Side;
  size?: DropdownMenuSize;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  closeOnSelect?: boolean;
}

const MENU_OFFSET = 4;

export function DropdownMenu({
  className,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  closeOnSelect = true,
  defaultOpen = false,
  disabled = false,
  items,
  onOpenChange,
  open,
  side = "bottom",
  size = "md",
  style,
  trigger,
  ...props
}: DropdownMenuProps) {
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    resolvedSide,
    enabledIds,
    activeIndex,
    getTriggerProps,
    getContentProps,
    getItemProps,
  } = useDropdownMenu({
    items,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    side,
    offset: MENU_OFFSET,
    closeOnEscape,
    closeOnOutsidePress,
    closeOnSelect,
  });
  const triggerProps = getTriggerProps<HTMLElement>(
    isValidElement(trigger)
      ? { ...trigger.props, ref: getChildRef<HTMLElement>(trigger) }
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
    "gridra-dropdown-menu",
    `gridra-dropdown-menu--${resolvedSide}`,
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

  if (!isValidElement(trigger)) {
    return null;
  }

  return (
    <>
      {cloneElement(trigger, triggerProps)}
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
                      item.disabled
                        ? "gridra-dropdown-menu__item--disabled"
                        : null,
                      item.destructive
                        ? "gridra-dropdown-menu__item--destructive"
                        : null,
                      isActive ? "gridra-dropdown-menu__item--active" : null,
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
