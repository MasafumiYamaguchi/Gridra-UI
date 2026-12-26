import type { ButtonHTMLAttributes } from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";

export interface UseSelectableGridOptions<
  TItem extends { id: string } = { id: string },
> {
  items: readonly TItem[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectionChange?: (
    next: string | null,
    previous: string | null,
  ) => void;
}

/** 選択と意味属性を提供し、グリッド配置や描画は利用側が担当する。 */
export function useSelectableGrid<TItem extends { id: string }>({
  items,
  selectedId,
  defaultSelectedId = null,
  onSelectionChange,
}: UseSelectableGridOptions<TItem>) {
  const resolve = (id: string | null) =>
    items.some((item) => item.id === id) ? id : null;

  const [raw, setRaw] = useControllableValue(
    selectedId === undefined ? undefined : resolve(selectedId),
    resolve(defaultSelectedId),
    (next, previous) => onSelectionChange?.(next, resolve(previous)),
  );
  const currentSelectedId = resolve(raw);

  const select = (id: string | null) => {
    const next = resolve(id);
    // 存在しないidは無視する。null（選択解除）だけは許可する。
    if (id !== null && next === null) return;

    if (next !== currentSelectedId) setRaw(next);
  };

  const getItemProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ): ButtonHTMLAttributes<HTMLButtonElement> => ({
    ...props,
    type: "button",
    "aria-selected": id === currentSelectedId,
    // 選択済みの項目を再度押すと、未選択状態へ戻す。
    onClick: composeHandlers(props.onClick, () => {
      if (!props.disabled) select(id === currentSelectedId ? null : id);
    }),
  });

  return { items, selectedId: currentSelectedId, select, getItemProps };
}
