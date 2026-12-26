import type { ReactNode } from "react";
import { useSelectableGrid } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";

export interface SelectableGridItem {
  id: string;
  label?: ReactNode;
}

export interface SelectableGridProps<
  TItem extends SelectableGridItem = SelectableGridItem,
> {
  items: TItem[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  columns?: number | string;
  className?: string;
  emptyState?: ReactNode;
  onSelectionChange?: (
    selectedId: string | null,
    previousSelectedId: string | null,
  ) => void;
  renderItem?: (item: TItem, state: { selected: boolean }) => ReactNode;
}

export function SelectableGrid<
  TItem extends SelectableGridItem = SelectableGridItem,
>({
  className,
  columns = "repeat(auto-fill, minmax(160px, 1fr))",
  defaultSelectedId = null,
  emptyState = "No items",
  items,
  onSelectionChange,
  renderItem,
  selectedId,
}: SelectableGridProps<TItem>) {
  const grid = useSelectableGrid({
    items,
    selectedId,
    defaultSelectedId,
    onSelectionChange,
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
        <div className="gridra-grid__empty">{emptyState}</div>
      </div>
    );
  }

  return (
    <div className={gridClassName} style={{ gridTemplateColumns }}>
      {items.map((item) => {
        const selected = item.id === grid.selectedId;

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
