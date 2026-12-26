import {
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import type { MergedRef, MergeProps } from "../internal/getterProps.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useClientLayoutEffect } from "../internal/useClientLayoutEffect.js";

export interface UseSelectableGridOptions<
  TItem extends { id: string } = { id: string },
> {
  items: readonly TItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (
    next: string | null,
    previous: string | null,
  ) => void;
}

/** 読み上げ上の1行。行の要素は空のまま置き、cellIdsのセルをaria-ownsで持たせる。 */
export interface SelectableGridRow {
  key: string;
  cellIds: string[];
}

interface GridLayout {
  rows: SelectableGridRow[];
  disabledIds: string[];
  signature: string;
}

function isRtl(element: Element) {
  return getComputedStyle(element).direction === "rtl";
}

/**
 * 前のセルより下にあるか、並びの先頭側の端が進んでいなければ、次の行になったとみなす。
 * 1列の時は横の位置がそろわないことがあり、横だけでは見分けられない。
 */
function splitRows(cells: HTMLElement[], rtl: boolean): HTMLElement[][] {
  const rows: HTMLElement[][] = [];
  let previous: DOMRect | undefined;

  for (const cell of cells) {
    const rect = cell.getBoundingClientRect();
    const wraps =
      !previous ||
      rect.top >= previous.bottom - 1 ||
      (rtl ? rect.right >= previous.right : rect.left <= previous.left);

    if (wraps) rows.push([cell]);
    else rows[rows.length - 1].push(cell);
    previous = rect;
  }

  return rows;
}

/** 行の中から、横の位置が最も重なるセルを返す。列をまたぐセルがあっても、見た目の真下と真上へ進める。 */
function findSameColumn(
  row: HTMLElement[] | undefined,
  current: DOMRect,
): HTMLElement | undefined {
  let found: HTMLElement | undefined;
  let widest = 0;

  for (const cell of row ?? []) {
    const rect = cell.getBoundingClientRect();
    const overlap =
      Math.min(rect.right, current.right) - Math.max(rect.left, current.left);

    // 大きさが0の時も、先頭側がそろっていれば同じ列とみなす。
    if (overlap > widest || (!found && rect.left === current.left)) {
      found = cell;
      widest = overlap;
    }
  }

  return found;
}

function isDisabledCell(cell: HTMLElement) {
  return (cell as HTMLButtonElement).disabled === true;
}

/** 選択・Gridパターンの意味属性とキー操作を提供し、配置や描画は利用側が担当する。 */
export function useSelectableGrid<TItem extends { id: string }>({
  items,
  value,
  defaultValue = null,
  onValueChange,
}: UseSelectableGridOptions<TItem>) {
  const resolve = (id: string | null) =>
    items.some((item) => item.id === id) ? id : null;

  const [raw, setRaw] = useControllableValue(
    value === undefined ? undefined : resolve(value),
    resolve(defaultValue),
    (next, previous) => onValueChange?.(next, resolve(previous)),
  );
  const currentValue = resolve(raw);

  const setValue = (id: string | null) => {
    const next = resolve(id);
    // 存在しないidは無視する。null（選択解除）だけは許可する。
    if (id !== null && next === null) return;

    if (next !== currentValue) setRaw(next);
  };

  const baseId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const cellRefs = useRef(new Map<string, HTMLElement>());
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [layout, setLayout] = useState<GridLayout | null>(null);

  const getCells = () =>
    Array.from(cellRefs.current.values()).sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );

  const getRtl = (cell: HTMLElement) =>
    isRtl(rootRef.current ?? cell.parentElement ?? cell);

  // 実際の配置から行を求め、変わったときだけ描画し直す。
  const measure = () => {
    const cells = getCells();
    let next: GridLayout | null = null;

    if (cells.length > 0) {
      const rows = splitRows(cells, getRtl(cells[0])).map((row, index) => ({
        key: `row-${index}`,
        cellIds: row.map((cell) => cell.id),
      }));
      const disabledIds = Array.from(cellRefs.current)
        .filter(([, cell]) => isDisabledCell(cell))
        .map(([id]) => id);

      next = {
        rows,
        disabledIds,
        signature: JSON.stringify([rows.map((row) => row.cellIds), disabledIds]),
      };
    }

    if (next?.signature !== layout?.signature) setLayout(next);
  };

  const measureRef = useRef(measure);
  const observedRef = useRef<{
    root: Element;
    cell: Element | undefined;
    observer: ResizeObserver;
  } | null>(null);

  // 列数だけが変わると全体の大きさは変わらないため、先頭のセルの大きさも見る。
  const observe = () => {
    const root = rootRef.current;
    const cell = getCells()[0];
    const observed = observedRef.current;
    if (observed && observed.root === root && observed.cell === cell) return;

    observed?.observer.disconnect();
    observedRef.current = null;
    if (!root || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => measureRef.current());
    observer.observe(root);
    if (cell) observer.observe(cell);
    observedRef.current = { root, cell, observer };
  };

  useClientLayoutEffect(() => {
    measureRef.current = measure;
    measure();
    observe();
  });

  useClientLayoutEffect(
    () => () => {
      observedRef.current?.observer.disconnect();
      observedRef.current = null;
    },
    [],
  );

  const defaultCellId = (index: number) => `${baseId}-cell-${index}`;

  // 配置を測る前（SSRと初回描画）は、すべてのセルを1行にまとめる。
  const rows: SelectableGridRow[] =
    items.length === 0
      ? []
      : (layout?.rows ?? [
          {
            key: "row-0",
            cellIds: items.map((_, index) => defaultCellId(index)),
          },
        ]);

  // Tabで止まるのは、最後にフォーカスしたセル、選んだセル、先頭のセルの順で1つだけ。
  const disabledIds = new Set(layout?.disabledIds);
  const canStop = (id: string | null) =>
    id !== null && !disabledIds.has(id) && items.some((item) => item.id === id);
  const tabStopId = canStop(focusedId)
    ? focusedId
    : canStop(currentValue)
      ? currentValue
      : (items.find((item) => !disabledIds.has(item.id))?.id ?? null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = event.currentTarget;
    if (event.target !== current || event.altKey || event.metaKey) return;

    const { key, ctrlKey } = event;
    const isEdgeKey = key === "Home" || key === "End";
    const isArrowKey =
      key === "ArrowLeft" ||
      key === "ArrowRight" ||
      key === "ArrowUp" ||
      key === "ArrowDown";
    if (!isEdgeKey && !(isArrowKey && !ctrlKey)) return;

    event.preventDefault();

    const cells = getCells();
    const rtl = getRtl(current);
    const grid = splitRows(cells, rtl);
    const rowIndex = grid.findIndex((row) => row.includes(current));
    if (rowIndex < 0) return;

    const enabled = (cell: HTMLElement) => !isDisabledCell(cell);
    let target: HTMLElement | undefined;

    if (isEdgeKey) {
      const scope = ctrlKey ? cells : grid[rowIndex];
      const candidates = scope.filter(enabled);
      target = candidates[key === "Home" ? 0 : candidates.length - 1];
    } else if (key === "ArrowLeft" || key === "ArrowRight") {
      const step = (key === "ArrowRight") !== rtl ? 1 : -1;
      let index = cells.indexOf(current) + step;
      while (cells[index] && !enabled(cells[index])) index += step;
      target = cells[index];
    } else {
      const step = key === "ArrowDown" ? 1 : -1;
      const rect = current.getBoundingClientRect();
      let index = rowIndex + step;
      target = findSameColumn(grid[index], rect);
      // 同じ列がdisabledなら、その先の行の同じ列へ進む。
      while (target && !enabled(target)) {
        index += step;
        target = findSameColumn(grid[index], rect);
      }
    }

    target?.focus();
  };

  const getRootProps = <TElement extends HTMLElement = HTMLDivElement>(
    props: HTMLAttributes<TElement> & { ref?: Ref<TElement> } = {},
  ): MergeProps<
    HTMLAttributes<TElement>,
    { role: "grid"; ref: MergedRef<TElement> }
  > => ({
    ...props,
    role: "grid",
    ref: mergeRefs<TElement>(props.ref, (element) => {
      rootRef.current = element;
      // 子の部品が後からマウントした時は、このhookのeffectが動かないため、ここでも監視を始める。
      if (element && !observedRef.current) observe();
    }),
  });

  const getRowProps = <TElement extends HTMLElement = HTMLDivElement>(
    row: SelectableGridRow,
    props: HTMLAttributes<TElement> = {},
  ): HTMLAttributes<TElement> => ({
    ...props,
    "role": "row",
    "aria-owns": row.cellIds.join(" "),
    // 行の要素がグリッドのマスを占めないようにする。
    "style": { ...props.style, position: "absolute" },
  });

  const getItemProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> & {
      ref?: Ref<HTMLButtonElement>;
    } = {},
  ): MergeProps<
    ButtonHTMLAttributes<HTMLButtonElement>,
    { ref: MergedRef<HTMLButtonElement> }
  > => ({
    ...props,
    "type": "button",
    "role": "gridcell",
    "id":
      props.id ?? defaultCellId(items.findIndex((item) => item.id === id)),
    "aria-selected": id === currentValue,
    "tabIndex": !props.disabled && id === tabStopId ? 0 : -1,
    "ref": mergeRefs<HTMLButtonElement>(props.ref, (element) => {
      if (element) cellRefs.current.set(id, element);
      else cellRefs.current.delete(id);
    }),
    "onFocus": composeHandlers(props.onFocus, () => {
      setFocusedId(id);
      // 拡大する動きの途中で測っていた場合に備えて、使い始める時に測り直す。
      measureRef.current();
    }),
    "onKeyDown": composeHandlers(props.onKeyDown, handleKeyDown),
    // 選択済みの項目を再度押すと、未選択状態へ戻す。
    "onClick": composeHandlers(props.onClick, () => {
      if (!props.disabled) setValue(id === currentValue ? null : id);
    }),
  });

  return {
    items,
    value: currentValue,
    setValue,
    rows,
    getRootProps,
    getRowProps,
    getItemProps,
  };
}
