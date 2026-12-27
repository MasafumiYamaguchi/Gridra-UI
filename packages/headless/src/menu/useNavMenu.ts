import {
  useMemo,
  useRef,
  type ReactNode,
  type KeyboardEvent,
  type HTMLAttributes,
  type Ref,
  type RefCallback,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import type { Orientation } from "@gridra-ui/core";
import { clampIndex } from "@gridra-ui/core/internal";
import { isCommand, type MenuSeparatorItem } from "./menuItems.js";

export interface NavMenuCommandItem {
  id: string;
  label: ReactNode;
  href?: string;
  disabled?: boolean;
  destructive?: boolean;
  /** 項目を実行した時の処理。hrefのある項目では、移動をリンクに任せるため呼ばれない。 */
  onSelect?: () => void;
}

export type NavMenuItem = NavMenuCommandItem | MenuSeparatorItem;

export interface NavMenuItemState {
  active: boolean;
  disabled: boolean;
  destructive: boolean;
  hasHref: boolean;
  orientation: Orientation;
}

/** 項目要素へ展開する props。roving focus 用の tabIndex と aria-current は getter が決める。 */
export type NavMenuItemProps<TElement extends HTMLElement> =
  HTMLAttributes<TElement> & {
    ref: RefCallback<TElement>;
    tabIndex: number;
    disabled: boolean;
  };

export interface UseNavMenuOptions {
  items: NavMenuItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (
    next: string | undefined,
    previous: string | undefined,
  ) => void;
  orientation?: Orientation;
}

// valueが有効なidかどうかを判定する
function normalizeValue(
  requestedId: string | undefined,
  commandItems: NavMenuCommandItem[],
): string | undefined {
  if (requestedId == null) return undefined;

  const item = commandItems.find((c) => c.id === requestedId);
  if (!item || item.disabled) return undefined;

  return requestedId;
}

/** ナビゲーション項目の選択とフォーカスを管理する。 */
export function useNavMenu({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = "vertical",
}: UseNavMenuOptions) {
  // itemをidで参照するため、itemのidをキーにしたMapを保持する
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());

  const commandItems = useMemo(() => items.filter(isCommand), [items]);

  const enabledItems = useMemo(
    () => commandItems.filter((c) => !c.disabled),
    [commandItems],
  );

  const enabledIds = useMemo(
    () => enabledItems.map((c) => c.id),
    [enabledItems],
  );

  // 初期値が存在しないitemやdisabled itemを指している場合は未選択として扱う。
  const safeDefaultValue = useMemo(
    () => normalizeValue(defaultValue, commandItems),
    [defaultValue, commandItems],
  );

  const [rawValue, setRawValue] = useControllableValue(
    value,
    safeDefaultValue,
    (next, previous) =>
      onValueChange?.(next, normalizeValue(previous, commandItems)),
  );

  // controlledなvalueも、items変更で無効になったvalueも、描画直前に正規化して
  // 有効なcommand itemだけを選択状態として受け入れる。
  const currentValue = useMemo(
    () => normalizeValue(rawValue, commandItems),
    [rawValue, commandItems],
  );

  const activeIndex = useMemo(
    () => (currentValue ? enabledIds.indexOf(currentValue) : -1),
    [currentValue, enabledIds],
  );

  const safeActiveIndex = activeIndex === -1 ? 0 : activeIndex;

  const focusedIndexRef = useRef(safeActiveIndex);

  // 外部からvalueが変更された場合、focusedIndexも更新する。
  focusedIndexRef.current = safeActiveIndex;

  const activate = (id: string) => {
    const item = commandItems.find((c) => c.id === id);
    if (!item || item.disabled) return;

    if (id !== currentValue) setRawValue(id);

    item.onSelect?.();
  };

  const focusItemById = (id: string) => {
    const el = itemRefs.current.get(id);
    el?.focus();
  };

  // 処理された安全なindexをもとに、対応するidを取得してfocusする
  const navigateByIndex = (index: number) => {
    const clamped = clampIndex(index, enabledIds.length);
    const id = enabledIds[clamped];
    if (id) focusItemById(id);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (enabledIds.length === 0) return;

    const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";

    const currentIndex = focusedIndexRef.current;

    switch (event.key) {
      case nextKey: {
        event.preventDefault();
        const next = (currentIndex + 1) % enabledIds.length;
        focusedIndexRef.current = next;
        navigateByIndex(next);
        break;
      }

      case prevKey: {
        event.preventDefault();
        const prev = (currentIndex - 1 + enabledIds.length) % enabledIds.length;
        focusedIndexRef.current = prev;
        navigateByIndex(prev);
        break;
      }

      case "Home": {
        event.preventDefault();
        focusedIndexRef.current = 0;
        navigateByIndex(0);
        break;
      }

      case "End": {
        event.preventDefault();
        focusedIndexRef.current = enabledIds.length - 1;
        navigateByIndex(enabledIds.length - 1);
        break;
      }
    }
  };

  const getRootProps = (
    props: HTMLAttributes<HTMLElement> = {},
  ): HTMLAttributes<HTMLElement> => ({
    ...props,
    onKeyDown: composeHandlers(props.onKeyDown, handleKeyDown),
  });

  const getItemProps = <TElement extends HTMLElement = HTMLButtonElement>(
    id: string,
    props: HTMLAttributes<TElement> & { ref?: Ref<TElement> } = {},
  ): NavMenuItemProps<TElement> => {
    const item = commandItems.find((item) => item.id === id);
    const disabled = !item || Boolean(item.disabled);

    return {
      ...props,
      "aria-current": id === currentValue ? ("page" as const) : undefined,
      "aria-disabled": disabled || undefined,
      tabIndex: id === currentValue ? 0 : -1,
      disabled,
      onClick: composeHandlers(props.onClick, () => {
        if (!item?.href) activate(id);
      }),
      ref: mergeRefs(props.ref, (element: TElement | null) => {
        if (element) itemRefs.current.set(id, element);
        else itemRefs.current.delete(id);
      }),
    };
  };

  return {
    items,
    value: currentValue,
    activate,
    getRootProps,
    getItemProps,
  };
}
