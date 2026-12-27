import type { HTMLAttributes, ReactNode } from "react";
import { useTabs, type UseTabsOptions, type ComponentSize } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";

export type { Orientation } from "@gridra-ui/headless";

type TabsSize = ComponentSize;

type TabsVariant = "line" | "boxed";

export interface TabsItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, "defaultValue">,
    UseTabsOptions<TabsItem> {
  items: TabsItem[];
  size?: TabsSize;
  variant?: TabsVariant;
}

/** 振る舞いはheadlessに委譲し、GridraのDOM構造と装飾を適用する。 */
export function Tabs({
  className,
  activationMode,
  defaultValue,
  items,
  onValueChange,
  orientation = "horizontal",
  size = "md",
  value,
  variant = "line",
  ...props
}: TabsProps) {
  const tabs = useTabs({
    items,
    value,
    defaultValue,
    onValueChange,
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
                item.id === tabs.value && "gridra-tabs__tab--selected",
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
