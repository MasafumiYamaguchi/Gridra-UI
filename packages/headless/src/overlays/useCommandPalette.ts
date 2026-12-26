import {
  useId,
  useMemo,
  useRef,
  type ChangeEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { useModalFocus } from "../internal/useModalFocus.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import { useStateWithReset } from "../internal/useStateWithReset.js";
import { clampIndex } from "@gridra-ui/core/internal";
import type { MenuSeparatorItem } from "../menu/menuItems.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

// idは選択状態・action通知・ref管理をつなぐ安定したコマンド識別子として使う。
export interface CommandPaletteCommandItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  group?: string;
  keywords?: string[];
  disabled?: boolean;
  destructive?: boolean;
}

export type CommandPaletteItem =
  CommandPaletteCommandItem | MenuSeparatorItem;

export interface UseCommandPaletteOptions {
  items: CommandPaletteItem[];
  onAction?: (id: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (next: string, previous: string) => void;
  closeOnSelect?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  /** dialog要素のid。省略時は自動生成し、triggerのaria-controlsも同じidを指す。 */
  id?: string;
}

function isCommand(
  item: CommandPaletteItem,
): item is CommandPaletteCommandItem {
  return !("type" in item) || item.type !== "separator";
}

function itemMatchesQuery(
  item: CommandPaletteCommandItem,
  query: string,
): boolean {
  if (!query) {
    return true;
  }

  // ReactNodeは完全なテキスト抽出をしない。検索対象は文字列として安全に読める範囲に限定する。
  const lower = query.toLowerCase();
  const fields = [
    getPlainSearchText(item.label),
    getPlainSearchText(item.description),
    item.group ?? "",
    ...(item.keywords ?? []),
  ];

  return fields.some((f) => f.toLowerCase().includes(lower));
}

function getPlainSearchText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return "";
}

/** 検索・選択・モーダルのフォーカス制御を独自DOMでも利用できる。 */
export function useCommandPalette({
  items,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  query,
  defaultQuery = "",
  onQueryChange,
  closeOnSelect = true,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  id,
}: UseCommandPaletteOptions) {
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const [currentQuery, setCurrentQuery] = useControllableValue(
    query,
    defaultQuery,
    onQueryChange,
  );
  // controlledなqueryは呼び出し側が値を持つため、閉じる時に空へ戻すかの判断に使う（closeを参照）。
  const isQueryControlled = query !== undefined;
  const triggerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  // 開き直した時と検索条件が変わった時は、先頭の候補から選び直す。
  const [activeIndex, setActiveIndex] = useStateWithReset(
    0,
    currentOpen ? `open:${currentQuery}` : "closed",
  );
  const portalMounted = usePortalMounted();
  const titleId = useId();
  const inputId = useId();

  const commandItems = useMemo(() => items.filter(isCommand), [items]);

  // 表示対象、操作対象、focus対象を段階的に分けることでseparator/disabled itemを誤って実行しない。
  const filteredCommands = useMemo(() => {
    if (!currentQuery) {
      return commandItems;
    }

    return commandItems.filter((item) => itemMatchesQuery(item, currentQuery));
  }, [commandItems, currentQuery]);
  const enabledFiltered = useMemo(
    () => filteredCommands.filter((item) => !item.disabled),
    [filteredCommands],
  );
  const enabledIds = useMemo(
    () => enabledFiltered.map((item) => item.id),
    [enabledFiltered],
  );

  const safeActiveIndex = clampIndex(activeIndex, enabledIds.length);

  // queryがcontrolledの場合、閉じる時のリセット判断も呼び出し側の責務として残す。
  const close = () => {
    setCurrentOpen(false);
    if (!isQueryControlled) {
      setCurrentQuery("");
    }
  };

  // action実行前に現在のitemsから再解決し、disabled化されたコマンドを実行しない。
  const activateItem = (id: string) => {
    const item = commandItems.find((c) => c.id === id);
    if (!item || item.disabled) {
      return;
    }

    onAction?.(id);
    if (closeOnSelect) {
      close();
    }
  };

  const focusItemByIndex = (index: number) => {
    if (enabledIds.length === 0) {
      return;
    }

    const clamped = clampIndex(index, enabledIds.length);
    setActiveIndex(clamped);
    const id = enabledIds[clamped];
    const el = itemRefs.current.get(id);
    el?.focus();
  };

  useModalFocus({
    visible: currentOpen && portalMounted,
    contentRef: dialogRef,
    initialFocusRef: inputRef,
    triggerRef,
  });

  const handleBackdropPointerDown = (event: React.PointerEvent) => {
    if (!closeOnOutsidePress) {
      return;
    }

    // dialog内のクリックでは閉じず、backdrop自体を押した時だけ閉じる。
    if (event.target === event.currentTarget) {
      close();
    }
  };

  useOverlayLayer({
    open: currentOpen,
    modal: true,
    closeOnEscape,
    contentRef: dialogRef,
    close,
  });

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCurrentQuery(event.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (enabledIds.length === 0) {
      return;
    }

    let handled = true;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        focusItemByIndex(safeActiveIndex + 1);
        break;
      }

      case "ArrowUp": {
        event.preventDefault();
        focusItemByIndex(safeActiveIndex - 1);
        break;
      }

      case "Home": {
        event.preventDefault();
        focusItemByIndex(0);
        break;
      }

      case "End": {
        event.preventDefault();
        focusItemByIndex(enabledIds.length - 1);
        break;
      }

      case "Enter": {
        event.preventDefault();
        const activeId = enabledIds[safeActiveIndex];
        if (activeId) {
          activateItem(activeId);
        }

        break;
      }

      default:
        handled = false;
    }

    if (handled) {
      event.stopPropagation();
    }
  };

  /**
   * コマンド項目(button)に展開するpropsを返す。
   * role は付けない。項目は roving tabIndex でフォーカスを移す native `<button>` であり、
   * listbox / option 構成(aria-activedescendant)ではないため、button のロールのままにしている。
   */
  const getItemProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> & {
      ref?: Ref<HTMLButtonElement>;
    } = {},
  ): ButtonHTMLAttributes<HTMLButtonElement> & {
    ref?: Ref<HTMLButtonElement>;
  } => {
    const item = filteredCommands.find((item) => item.id === id) ?? {
      id,
      label: null,
      disabled: true,
    };
    const isActive = enabledIds[safeActiveIndex] === id;

    return {
      ...props,
      "disabled": item.disabled,
      "onClick": composeHandlers(props.onClick, () => activateItem(item.id)),
      "onMouseEnter": composeHandlers(props.onMouseEnter, () => {
        if (!item.disabled) {
          const idx = enabledIds.indexOf(item.id);
          if (idx !== -1) {
            setActiveIndex(idx);
          }
        }
      }),
      "ref": mergeRefs(props.ref, (el) => {
        if (el) {
          itemRefs.current.set(item.id, el);
        } else {
          itemRefs.current.delete(item.id);
        }
      }),
      "tabIndex": isActive ? 0 : -1,
      "type": "button",
    };
  };

  const getInputProps = (
    props: InputHTMLAttributes<HTMLInputElement> & {
      ref?: Ref<HTMLInputElement>;
    } = {},
  ): InputHTMLAttributes<HTMLInputElement> & {
    ref?: Ref<HTMLInputElement>;
  } => {
    return {
      ...props,
      "autoComplete": "off",
      "id": inputId,
      "onChange": composeHandlers(props.onChange, handleSearchChange),
      "ref": mergeRefs(props.ref, (element: HTMLInputElement | null) => {
        inputRef.current = element;
      }),
      "type": "text",
      "value": currentQuery,
    };
  };

  const generatedDialogId = useId();
  const dialogId = id ?? generatedDialogId;

  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean;
    "aria-haspopup": "dialog";
    onClick: (event: ReactMouseEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": currentOpen ? dialogId : undefined,
    "aria-expanded": currentOpen,
    "aria-haspopup": "dialog" as const,
    onClick: composeHandlers(props.onClick, () => {
      if (currentOpen) {
        close();
      } else {
        setCurrentOpen(true);
      }
    }),
    ref: mergeRefs(props.ref, (element: T | null) => {
      triggerRef.current = element;
    }),
  });

  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "dialog";
    "aria-modal": true;
    "aria-labelledby": string;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
    ref: MergedRef<HTMLDivElement>;
  }> => ({
    ...props,
    id: props.id ?? dialogId,
    role: "dialog" as const,
    "aria-modal": true as const,
    "aria-labelledby": titleId,
    onKeyDown: composeHandlers(props.onKeyDown, handleKeyDown),
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      dialogRef.current = element;
    }),
  });

  const getBackdropProps = (props: HTMLAttributes<HTMLDivElement> = {}): MergeProps<HTMLAttributes<HTMLDivElement>, {
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  }> => ({
    ...props,
    onPointerDown: composeHandlers(
      props.onPointerDown,
      handleBackdropPointerDown,
    ),
  });

  return {
    open: currentOpen,
    query: currentQuery,
    portalMounted,
    triggerRef,
    titleId,
    inputId,
    filteredCommands,
    enabledIds,
    activeIndex: safeActiveIndex,
    close,
    setOpen: setCurrentOpen,
    activateItem,
    getTriggerProps,
    getContentProps,
    getBackdropProps,
    getItemProps,
    getInputProps,
  };
}
