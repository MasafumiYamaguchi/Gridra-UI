import {
  useNavMenu,
  type NavMenuCommandItem,
  type NavMenuItem,
  type NavMenuItemState,
  type Orientation,
} from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type {
  NavMenuCommandItem,
  NavMenuItem,
  NavMenuItemState,
  Orientation,
  MenuSeparatorItem,
} from "@gridra-ui/headless";

type MenuSize = "sm" | "md" | "lg";

export interface NavMenuProps extends HTMLAttributes<HTMLElement> {
  items: NavMenuItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (
    nextId: string | undefined,
    previousId: string | undefined,
  ) => void;
  onAction?: (id: string) => void;
  renderItem?: (
    item: NavMenuCommandItem,
    state: NavMenuItemState,
  ) => ReactNode;
  orientation?: Orientation;
  size?: MenuSize;
}

export function NavMenu({
  activeId,
  "aria-label": ariaLabel = "Menu",
  className,
  defaultActiveId,
  items,
  onAction,
  onActiveIdChange,
  orientation = "vertical",
  renderItem,
  size = "md",
  ...props
}: NavMenuProps) {
  const { safeActiveId, getRootProps, getItemProps, isCommand } = useNavMenu(
    {
      items,
      activeId,
      defaultActiveId,
      onActiveIdChange,
      onAction,
      orientation,
    },
  );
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

          const isActive = item.id === safeActiveId;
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
