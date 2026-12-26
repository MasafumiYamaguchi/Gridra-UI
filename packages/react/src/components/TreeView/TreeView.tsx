import { useTreeView, type TreeViewItem, type ComponentSize } from "@gridra-ui/headless";
import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type { TreeViewItem } from "@gridra-ui/headless";

type TreeViewSize = ComponentSize;

export interface TreeViewProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue"
> {
  items: TreeViewItem[];
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (nextIds: string[], previousIds: string[]) => void;
  /** 選んでいる項目のid。nullは未選択。 */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (next: string | null, previous: string | null) => void;
  renderItem?: (
    item: TreeViewItem,
    state: {
      depth: number;
      disabled: boolean;
      expanded: boolean;
      focused: boolean;
      hasChildren: boolean;
      selected: boolean;
    },
  ) => ReactNode;
  size?: TreeViewSize;
  empty?: ReactNode;
}

export function TreeView({
  className,
  defaultExpandedIds,
  defaultValue,
  empty,
  expandedIds: expandedIdsProp,
  items,
  onExpandedIdsChange,
  onValueChange,
  renderItem,
  size = "md",
  value,
  ...props
}: TreeViewProps) {
  const {
    value: selectedValue,
    flatItems,
    isExpanded,
    isFocused,
    getRootProps,
    getRowProps,
  } = useTreeView({
    items,
    expandedIds: expandedIdsProp,
    defaultExpandedIds,
    onExpandedIdsChange,
    value,
    defaultValue,
    onValueChange,
  });
  // groupのidを他のtreeと衝突させないための基点。
  const baseId = useId();
  if (items.length === 0) {
    // 空の場合はtree roleを作らず、任意のemptyだけを表示する。
    return (
      <div
        {...props}
        className={cx("gridra-tree-view", className)}
      >
        {empty != null ? (
          <div className="gridra-tree-view__empty">{empty}</div>
        ) : null}
      </div>
    );
  }

  const rootClassName = cx("gridra-tree-view", `gridra-tree-view--${size}`, className);

  return (
    <div {...props} className={rootClassName}>
      <ul {...getRootProps({ className: "gridra-tree-view__list" })}>
        {flatItems.map(({ item, depth, hasChildren, key }) => {
          // disabled項目は表示に残すが、フォーカス・クリック・展開の対象外にする。
          const isDisabled = item.disabled ?? false;
          const expanded = !isDisabled && hasChildren && isExpanded(item.id);
          const focused = isFocused(item.id);
          const selected = !isDisabled && item.id === selectedValue;
          const groupId = `${baseId}-group-${key}`;
          const itemContent = renderItem ? (
            renderItem(item, {
              depth,
              disabled: isDisabled,
              expanded,
              focused,
              hasChildren,
              selected,
            })
          ) : (
            <span className="gridra-tree-view__label-text">{item.label}</span>
          );

          return (
            <li
              key={key}
              aria-expanded={hasChildren ? expanded : undefined}
              aria-level={depth + 1}
              aria-selected={isDisabled ? undefined : selected}
              className={cx("gridra-tree-view__item", isDisabled && "gridra-tree-view__item--disabled")}
              role="treeitem"
            >
              <div
                {...getRowProps(item)}
                className={cx(
                  "gridra-tree-view__row",
                  focused && "gridra-tree-view__row--focused",
                  selected && "gridra-tree-view__row--selected",
                )}
              >
                <span
                  className="gridra-tree-view__indent"
                  style={{ width: depth * 16 }}
                />
                {hasChildren ? (
                  <span
                    aria-hidden="true"
                    className={cx("gridra-tree-view__chevron", expanded && "gridra-tree-view__chevron--expanded")}
                  />
                ) : (
                  <span className="gridra-tree-view__chevron-spacer" />
                )}
                <span className="gridra-tree-view__label">{itemContent}</span>
              </div>
              {hasChildren && item.children && item.children.length > 0 ? (
                <ul
                  className="gridra-tree-view__group"
                  hidden={!expanded}
                  id={groupId}
                  role="group"
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
