import {
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from "react";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { uniqueById } from "../internal/uniqueById.js";

export interface AccordionItemState {
  id: string;
  disabled?: boolean;
}

export interface UseAccordionOptions<
  TItem extends AccordionItemState = AccordionItemState,
> {
  items: readonly TItem[];
  /** trueなら複数の項目を同時に開ける。 */
  multiple?: boolean;
  /** 開いている項目のid。単一モードでは先頭の1件だけを使う。 */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[], previous: string[]) => void;
  collapsible?: boolean;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>;
};

/** 開閉規則とキーボード操作を提供し、見出し・内容の描画は利用側が決める。 */
export function useAccordion<TItem extends AccordionItemState>({
  items: inputItems,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  collapsible = false,
}: UseAccordionOptions<TItem>) {
  const baseId = useId();
  // 重複idは最初の項目だけを有効扱いにする。
  const items = useMemo(() => uniqueById(inputItems), [inputItems]);
  // 開閉対象とキーボード移動対象を同じ定義にそろえ、disabled itemを除外する。
  const enabledIds = items
    .filter((item) => !item.disabled)
    .map((item) => item.id);

  // 型を通らないJavaScriptの呼び出しで文字列が渡っても、1文字ずつのid列として扱わない。
  const toIds = (raw: string[]) => (Array.isArray(raw) ? raw : []);

  // 現在有効なidだけに絞る。単一モードでは先頭の1件だけを使う。
  const normalize = (raw: string[]): string[] => {
    const ids = toIds(raw);

    return [...new Set(multiple ? ids : ids.slice(0, 1))].filter((id) =>
      enabledIds.includes(id),
    );
  };

  // defaultValueはitems/multiple変更で無効になり得るため、初期状態として安全なidに正規化する。
  // useControllableValueは使わない: 配列は毎回別の参照になり、描画のたびに有効idへの正規化も要るため。
  const [internalValue, setInternalValue] = useState<string[]>(() => {
    if (multiple) return defaultValue ?? [];

    if (defaultValue === undefined) return enabledIds.slice(0, 1);

    const first = toIds(defaultValue)[0];
    if (!first) return [];

    return items.some((item) => item.id === first)
      ? [first]
      : enabledIds.slice(0, 1);
  });
  const expandedIds = normalize(value === undefined ? internalValue : value);
  const headers = useRef(new Map<string, HTMLButtonElement>());

  const isExpanded = (id: string) => expandedIds.includes(id);

  const toggle = (id: string) => {
    if (!enabledIds.includes(id)) return;

    let nextIds: string[];
    if (!multiple) {
      if (isExpanded(id) && !collapsible) return;

      nextIds = isExpanded(id) ? [] : [id];
    } else {
      nextIds = isExpanded(id)
        ? expandedIds.filter((current) => current !== id)
        : [...expandedIds, id];
    }

    if (value === undefined) setInternalValue(nextIds);

    onValueChange?.(nextIds, expandedIds);
  };

  const onKeyDown = (id: string, event: KeyboardEvent<HTMLButtonElement>) => {
    const index = enabledIds.indexOf(id);
    if (index < 0) return;

    let nextIndex: number;
    switch (event.key) {
      case "ArrowDown":
        nextIndex = index + 1;
        break;

      case "ArrowUp":
        nextIndex = index - 1;
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = enabledIds.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();
    headers.current.get(enabledIds[nextIndex])?.focus();
  };

  const getTriggerProps = (
    id: string,
    props: ButtonProps = {},
  ): ButtonProps => {
    const item = items.find((item) => item.id === id);
    const disabled = !item || Boolean(item.disabled);

    return {
      ...props,
      id: `${baseId}-header-${id}`,
      type: "button",
      disabled,
      "aria-disabled": disabled || undefined,
      "aria-expanded": isExpanded(id),
      "aria-controls": `${baseId}-panel-${id}`,
      onClick: composeHandlers(props.onClick, () => toggle(id)),
      onKeyDown: composeHandlers(props.onKeyDown, (event) =>
        onKeyDown(id, event),
      ),
      ref: mergeRefs(props.ref, (element: HTMLButtonElement | null) => {
        if (element) headers.current.set(id, element);
        else headers.current.delete(id);
      }),
    };
  };

  const getPanelProps = (
    id: string,
    props: HTMLAttributes<HTMLDivElement> = {},
  ): HTMLAttributes<HTMLDivElement> => ({
    ...props,
    id: `${baseId}-panel-${id}`,
    role: "region",
    "aria-labelledby": `${baseId}-header-${id}`,
    hidden: !isExpanded(id),
  });

  return {
    items,
    value: expandedIds,
    isExpanded,
    toggle,
    getTriggerProps,
    getPanelProps,
  };
}
