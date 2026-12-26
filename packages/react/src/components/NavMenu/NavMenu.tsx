import {
  isCommand,
  useNavMenu,
  type NavMenuCommandItem,
  type NavMenuItem,
  type NavMenuItemState,
  type Orientation,
  type ComponentSize,
} from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { useLabels } from "../../internal/labels.js";

export type {
  NavMenuCommandItem,
  NavMenuItem,
  NavMenuItemState,
  Orientation,
  MenuSeparatorItem,
} from "@gridra-ui/headless";

type MenuSize = ComponentSize;

// HTML属性のonSelectは文字の選択で呼ばれる。項目のonSelectと取り違えないように外す。
export interface NavMenuProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "defaultValue" | "onSelect"
> {
  items: NavMenuItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (
    next: string | undefined,
    previous: string | undefined,
  ) => void;
  renderItem?: (
    item: NavMenuCommandItem,
    state: NavMenuItemState,
  ) => ReactNode;
  orientation?: Orientation;
  size?: MenuSize;
}

export function NavMenu({
  "aria-label": ariaLabelProp,
  className,
  defaultValue,
  items,
  onValueChange,
  orientation = "vertical",
  renderItem,
  size = "md",
  value,
  ...props
}: NavMenuProps) {
  const text = useLabels().navMenu;
  const ariaLabel = ariaLabelProp ?? text.navigation;
  const { value: activeValue, getRootProps, getItemProps } = useNavMenu({
    items,
    value,
    defaultValue,
    onValueChange,
    orientation,
  });
  const rootClassName = cx(
    "gridra-menu",
    `gridra-menu--${orientation}`,
    `gridra-menu--${size}`,
    className,
  );

  if (items.length === 0) {
    return (
      <nav aria-label={ariaLabel} className={rootClassName} {...props}>
        <ul className="gridra-menu__list" />
      </nav>
    );
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={rootClassName}
      {...getRootProps(props)}
    >
      <ul className="gridra-menu__list" role="list">
        {items.map((item, index) => {
          if (!isCommand(item)) {
            return (
              <li
                className="gridra-menu__separator"
                key={item.id ?? `sep-${index}`}
                role="separator"
              />
            );
          }

          const isActive = item.id === activeValue;
          const tagClassName = cx(
            "gridra-menu__item",
            item.disabled ? "gridra-menu__item--disabled" : null,
            item.destructive ? "gridra-menu__item--destructive" : null,
            isActive ? "gridra-menu__item--active" : null,
          );

          const state: NavMenuItemState = {
            active: isActive,
            disabled: !!item.disabled,
            destructive: !!item.destructive,
            hasHref: !!item.href,
            orientation,
          };

          const content = renderItem ? (
            renderItem(item, state)
          ) : (
            <span className="gridra-menu__item-label">{item.label}</span>
          );

          if (item.href && !item.disabled) {
            return (
              <li className="gridra-menu__list-item" key={item.id}>
                <a
                  className={tagClassName}
                  href={item.href}
                  {...getItemProps<HTMLAnchorElement>(item.id)}
                >
                  {content}
                </a>
              </li>
            );
          }

          return (
            <li className="gridra-menu__list-item" key={item.id}>
              <button
                className={tagClassName}
                {...getItemProps(item.id)}
                type="button"
              >
                {content}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
