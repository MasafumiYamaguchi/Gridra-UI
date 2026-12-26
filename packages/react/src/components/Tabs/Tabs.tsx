import type { HTMLAttributes, ReactNode } from "react";
import { useTabs, type UseTabsOptions } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";

export type { Orientation } from "@gridra-ui/headless";

type TabsSize = "sm" | "md" | "lg";

type TabsVariant = "line" | "boxed";

export interface TabsItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps
  extends HTMLAttributes<HTMLDivElement>, UseTabsOptions<TabsItem> {
  items: TabsItem[];
  size?: TabsSize;
  variant?: TabsVariant;
}

/** 振る舞いはheadlessに委譲し、GridraのDOM構造と装飾を適用する。 */
export function Tabs({
  className,
  activationMode,
  defaultSelectedId,
  items,
  onSelectionChange,
  orientation = "horizontal",
  selectedId,
  size = "md",
  variant = "line",
  ...props
}: TabsProps) {
  const tabs = useTabs({
    items,
    selectedId,
    defaultSelectedId,
    onSelectionChange,
    orientation,
    activationMode,
  });

  return (
    <div
      {...props}
      className={cx(
        "gridra-tabs",
        `gridra-tabs--${orientation}`,
        `gridra-tabs--${variant}`,
        `gridra-tabs--${size}`,
        className,
      )}
    >
      <div {...tabs.getTabListProps({ className: "gridra-tabs__list" })}>
        {tabs.items.map((item) => (
          <button
            key={item.id}
            {...tabs.getTabProps(item.id, {
              className: cx(
                "gridra-tabs__tab",
                item.disabled && "gridra-tabs__tab--disabled",
                item.id === tabs.selectedId && "gridra-tabs__tab--selected",
              ),
            })}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tabs.selectedItem ? (
        <div
          {...tabs.getPanelProps(tabs.selectedItem.id, {
            className: "gridra-tabs__panel",
          })}
        >
          {tabs.selectedItem.content}
        </div>
      ) : null}
    </div>
  );
}
