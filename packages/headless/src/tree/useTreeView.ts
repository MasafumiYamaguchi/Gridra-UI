import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import type { MergedRef, MergeProps } from "../internal/getterProps.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useClientLayoutEffect } from "../internal/useClientLayoutEffect.js";

export interface TreeViewItem {
  id: string;
  label: ReactNode;
  children?: TreeViewItem[];
  disabled?: boolean;
}

interface FlatItem {
  item: TreeViewItem;
  depth: number;
  hasChildren: boolean;
  key: string;
  /** 同じ親を持つ項目の中で何番目か（1始まり）。 */
  posInSet: number;
  setSize: number;
}

function buildIdMap(items: TreeViewItem[]): {
  validMap: Map<string, TreeViewItem>;
} {
  // 入れ子全体を走査し、展開idの妥当性を一定時間で確認できるMapを作る。
  const validMap = new Map<string, TreeViewItem>();

  const walk = (list: TreeViewItem[]) => {
    for (const item of list) {
      // idが重複した場合は、先に現れた項目を正規の参照先として残す。
      if (!validMap.has(item.id)) {
        validMap.set(item.id, item);
      }

      if (item.children) walk(item.children);
    }
  };

  walk(items);

  return { validMap };
}

function flattenItems(
  items: TreeViewItem[],
  expandedIds: Set<string>,
  depth: number = 0,
  parentKey: string = "",
): FlatItem[] {
  // 展開中の枝だけを再帰的に追加し、現在画面に見える行の順序へ変換する。
  const result: FlatItem[] = [];
  const counts = new Map<string, number>();
  for (const [index, item] of items.entries()) {
    // React keyは階層と、同じidの何個目かで区別する。位置を使うと、上に項目を足した時に
    // 下の行が作り直され、フォーカスが外れる。
    const count = counts.get(item.id) ?? 0;
    counts.set(item.id, count + 1);
    const key = parentKey
      ? `${parentKey}/${item.id}-${count}`
      : `${item.id}-${count}`;
    const hasChildren = (item.children?.length ?? 0) > 0;
    result.push({
      item,
      depth,
      hasChildren,
      key,
      posInSet: index + 1,
      setSize: items.length,
    });
    if (hasChildren && expandedIds.has(item.id) && item.children) {
      result.push(...flattenItems(item.children, expandedIds, depth + 1, key));
    }
  }

  return result;
}

export interface UseTreeViewOptions {
  items: TreeViewItem[];
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (next: string[], previous: string[]) => void;
  /** 選んでいる項目のid。nullは未選択。 */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (next: string | null, previous: string | null) => void;
}

/** ツリーの展開・可視行・フォーカス操作を描画から独立させる。 */
export function useTreeView({
  items,
  expandedIds: expandedIdsProp,
  defaultExpandedIds,
  onExpandedIdsChange,
  value,
  defaultValue = null,
  onValueChange,
}: UseTreeViewOptions) {
  // roving tabIndexで移動先の行を直接focusするため、idとDOMを対応付ける。
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const { validMap } = useMemo(() => buildIdMap(items), [items]);

  const sanitizeIds = useCallback(
    // 存在しないidやdisabled項目は展開状態として受け入れない。
    (ids: string[]): string[] =>
      ids.filter((id) => {
        const resolved = validMap.get(id);

        return resolved && !resolved.disabled;
      }),
    [validMap],
  );

  // 存在しないidやdisabled項目は、選択していない状態として扱う。
  const resolveValue = (id: string | null) => {
    const item = id === null ? undefined : validMap.get(id);

    return item && !item.disabled ? id : null;
  };

  const [rawValue, setRawValue] = useControllableValue<string | null>(
    value === undefined ? undefined : resolveValue(value),
    resolveValue(defaultValue),
    (next, previous) => onValueChange?.(next, resolveValue(previous)),
  );
  // 折りたたまれた枝の中の項目も、選んだまま保つ。
  const currentValue = resolveValue(rawValue);

  const setValue = (id: string | null) => {
    const next = resolveValue(id);
    // 存在しないidとdisabled項目は無視する。null（選択解除）だけは許可する。
    if (id !== null && next === null) return;

    if (next !== currentValue) setRawValue(next);
  };

  const [rawExpandedIds, setRawExpandedIds] = useControllableValue<string[]>(
    expandedIdsProp,
    defaultExpandedIds ?? [],
    (next, previous) =>
      onExpandedIdsChange?.(sanitizeIds(next), sanitizeIds(previous)),
  );

  // 描画と判定を効率化するため、有効な展開idだけをSetへ変換する。
  const expandedSet = useMemo(
    () => new Set(sanitizeIds(rawExpandedIds)),
    [rawExpandedIds, sanitizeIds],
  );

  // キーボード移動は、展開状態から生成した可視行だけを対象にする。
  const flatItems = useMemo(
    () => flattenItems(items, expandedSet),
    [items, expandedSet],
  );

  const enabledFlatIds = useMemo(
    () => flatItems.filter((f) => !f.item.disabled).map((f) => f.item.id),
    [flatItems],
  );

  // 最後にフォーカスした行（Tabで戻る先）と、いま実際にフォーカスがある行。
  const [lastFocusedId, setLastFocusedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const isVisible = (id: string) => flatItems.some((f) => f.item.id === id);

  // 折りたたみでフォーカス行が消えた場合は、選んだ行か、最初の有効な可視行へ戻す。
  // どの行にもTabで入れない状態を描画しないよう、render中に直す。
  if (lastFocusedId && !isVisible(lastFocusedId)) setLastFocusedId(null);
  // 消えた行にはblurが届かないことがあるため、ここでも解除する。
  if (focusedId && !isVisible(focusedId)) setFocusedId(null);

  // disabledになった行や作り直された行は、blurが届かないままフォーカスを失うことがある。
  useClientLayoutEffect(() => {
    if (focusedId === null) return;
    const row = rowRefs.current.get(focusedId);
    const root = row?.getRootNode() as Document | ShadowRoot | undefined;
    if (!row || root?.activeElement !== row) setFocusedId(null);
  });

  const canStop = (id: string | null) =>
    id !== null && enabledFlatIds.includes(id);
  const tabStopId = canStop(lastFocusedId)
    ? lastFocusedId
    : canStop(currentValue)
      ? currentValue
      : (enabledFlatIds[0] ?? null);

  const focusRow = useCallback((id: string) => {
    rowRefs.current.get(id)?.focus();
  }, []);

  const moveFocusVertical = useCallback(
    (currentId: string, direction: -1 | 1) => {
      const idx = enabledFlatIds.indexOf(currentId);
      if (idx < 0) return;

      const nextIdx = idx + direction;
      if (nextIdx >= 0 && nextIdx < enabledFlatIds.length) {
        focusRow(enabledFlatIds[nextIdx]);
      }
    },
    [enabledFlatIds, focusRow],
  );

  const findParentId = useCallback(
    (currentId: string): string | null => {
      // 平坦化された直前方向をたどり、depthが1つ浅い最寄りの親を探す。
      const idx = flatItems.findIndex((f) => f.item.id === currentId);
      if (idx <= 0) return null;

      const currentDepth = flatItems[idx].depth;
      for (let i = idx - 1; i >= 0; i--) {
        if (
          flatItems[i].depth === currentDepth - 1 &&
          flatItems[i].hasChildren
        ) {
          return flatItems[i].item.id;
        }
      }

      return null;
    },
    [flatItems],
  );

  const toggleExpand = useCallback(
    (id: string) => {
      const item = validMap.get(id);
      if (!item || item.disabled || !item.children?.length) return;

      // controlled/uncontrolledの違いはhookへ委ね、次のid配列だけを組み立てる。
      if (expandedSet.has(id)) {
        setRawExpandedIds(rawExpandedIds.filter((e) => e !== id));
      } else {
        setRawExpandedIds([...rawExpandedIds, id]);
      }
    },
    [expandedSet, rawExpandedIds, setRawExpandedIds],
  );

  const handleRowKeyDown = useCallback(
    (event: KeyboardEvent, item: TreeViewItem, hasChildren: boolean) => {
      const { id } = item;

      // 上下は可視行間、左右は展開・折りたたみ・親子移動として扱う。
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          moveFocusVertical(id, 1);
          break;

        case "ArrowUp":
          event.preventDefault();
          moveFocusVertical(id, -1);
          break;

        case "ArrowRight":
          event.preventDefault();
          if (hasChildren) {
            if (!expandedSet.has(id)) {
              toggleExpand(id);
            } else {
              const idx = enabledFlatIds.indexOf(id);
              if (idx >= 0 && idx + 1 < enabledFlatIds.length) {
                focusRow(enabledFlatIds[idx + 1]);
              }
            }
          }
          break;

        case "ArrowLeft":
          event.preventDefault();
          if (hasChildren && expandedSet.has(id)) {
            toggleExpand(id);
          } else {
            const parentId = findParentId(id);
            if (parentId) {
              focusRow(parentId);
            }
          }
          break;

        case "Home":
          event.preventDefault();
          if (enabledFlatIds.length > 0) {
            focusRow(enabledFlatIds[0]);
          }
          break;

        case "End":
          event.preventDefault();
          if (enabledFlatIds.length > 0) {
            focusRow(enabledFlatIds[enabledFlatIds.length - 1]);
          }
          break;
      }
    },
    [
      expandedSet,
      toggleExpand,
      moveFocusVertical,
      enabledFlatIds,
      focusRow,
      findParentId,
    ],
  );

  // 有効な展開idに含まれるかを返す。idは重複し得るため、枝かどうかは行ごとに判定する。
  const isExpanded = (id: string) => expandedSet.has(id);

  // その行に実際にフォーカスがあるかを返す。Tabで止まるだけの行はfalse。
  const isFocused = (id: string) => focusedId === id;

  // 行はフォーカスを受ける要素そのものがtreeitemになる。
  const getRowProps = (
    item: TreeViewItem,
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<
    HTMLAttributes<HTMLDivElement>,
    { ref: MergedRef<HTMLDivElement> }
  > => {
    const isDisabled = Boolean(item.disabled);
    const hasChildren = (item.children?.length ?? 0) > 0;
    // idが重複しても取り違えないよう、まず同じオブジェクトの行を探す。
    const row =
      flatItems.find((f) => f.item === item) ??
      flatItems.find((f) => f.item.id === item.id);

    return {
      ...props,
      "role": "treeitem",
      "aria-level": row ? row.depth + 1 : undefined,
      "aria-setsize": row?.setSize,
      "aria-posinset": row?.posInSet,
      "aria-expanded": hasChildren
        ? !isDisabled && isExpanded(item.id)
        : undefined,
      "aria-selected": isDisabled ? undefined : item.id === currentValue,
      "aria-disabled": isDisabled || undefined,
      "ref": mergeRefs<HTMLDivElement>(props.ref, (el) => {
        // アンマウント時にはMapから削除し、古いDOM参照を残さない。
        if (el) rowRefs.current.set(item.id, el);
        else rowRefs.current.delete(item.id);
      }),
      "tabIndex": isDisabled ? undefined : item.id === tabStopId ? 0 : -1,
      // 行の中の入力欄などのフォーカスは、行のフォーカスに数えない。
      "onFocus": composeHandlers(props.onFocus, (e) => {
        if (isDisabled || e.target !== e.currentTarget) return;
        setFocusedId(item.id);
        setLastFocusedId(item.id);
      }),
      "onBlur": composeHandlers(props.onBlur, (e) => {
        if (e.target === e.currentTarget) setFocusedId(null);
      }),
      "onClick": composeHandlers(props.onClick, () => {
        if (!isDisabled) setValue(item.id);

        if (!isDisabled && hasChildren) toggleExpand(item.id);
      }),
      "onKeyDown": composeHandlers(props.onKeyDown, (e) => {
        // 行の中の入力欄やリンクのキー操作は奪わない。
        if (isDisabled || e.target !== e.currentTarget) return;
        // ブラウザの「戻る」（Alt+←）などを奪わない。
        if (e.altKey || e.ctrlKey || e.metaKey) return;

        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (e.repeat) return;
          // Enterはクリックと同じ扱いにし、利用側のonClickにも届ける。Spaceは選ぶだけ。
          if (e.key === "Enter") (e.currentTarget as HTMLElement).click();
          else setValue(item.id);
          return;
        }

        handleRowKeyDown(e, item, hasChildren);
      }),
    };
  };

  const getRootProps = (
    props: HTMLAttributes<HTMLElement> = {},
  ): HTMLAttributes<HTMLElement> => ({ ...props, role: "tree" });

  return {
    value: currentValue,
    setValue,
    getRootProps,
    flatItems,
    isExpanded,
    isFocused,
    toggleExpand,
    getRowProps,
  };
}
