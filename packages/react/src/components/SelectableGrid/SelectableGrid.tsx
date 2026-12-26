import type { ReactNode } from "react";
import { useSelectableGrid } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";
import { useLabels } from "../../internal/labels.js";

export interface SelectableGridItem {
  id: string;
  label?: ReactNode;
}

export interface SelectableGridProps<
  TItem extends SelectableGridItem = SelectableGridItem,
> {
  items: TItem[];
  value?: string | null;
  defaultValue?: string | null;
  columns?: number | string;
  className?: string;
  empty?: ReactNode;
  onValueChange?: (next: string | null, previous: string | null) => void;
  renderItem?: (item: TItem, state: { selected: boolean }) => ReactNode;
}

export function SelectableGrid<
  TItem extends SelectableGridItem = SelectableGridItem,
>({
  className,
  columns = "repeat(auto-fill, minmax(160px, 1fr))",
  defaultValue = null,
  empty,
  items,
  onValueChange,
  renderItem,
  value,
}: SelectableGridProps<TItem>) {
  const text = useLabels().selectableGrid;
  const grid = useSelectableGrid({
    items,
    value,
    defaultValue,
    onValueChange,
  });
  // 数値は等分列へ変換し、文字列なら利用側が指定したCSS Grid定義をそのまま使う。
  const gridTemplateColumns =
    typeof columns === "number"
      ? `repeat(${columns}, minmax(0, 1fr))`
      : columns;
  const gridClassName = cx("gridra-grid", className);

  if (items.length === 0) {
    return (
      <div className={gridClassName} style={{ gridTemplateColumns }}>
        <div className="gridra-grid__empty">{empty === undefined ? text.empty : empty}</div>
      </div>
    );
  }

  return (
    <div className={gridClassName} style={{ gridTemplateColumns }}>
      {items.map((item) => {
        const selected = item.id === grid.value;

        return (
          <button
            {...grid.getItemProps(item.id)}
            className="gridra-grid__item"
            key={item.id}
          >
            {renderItem
              ? renderItem(item, { selected })
              : (item.label ?? item.id)}
          </button>
        );
      })}
    </div>
  );
}
