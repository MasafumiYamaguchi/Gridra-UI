import {
  useCommandPalette,
  type CommandPaletteCommandItem,
  type CommandPaletteItem,
  type ComponentSize,
} from "@gridra-ui/headless";
import type { ThemeName } from "../../theme.js";
import {
  cloneElement,
  isValidElement,
  useMemo,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { mergeLabels, useLabels, type Labels } from "../../internal/labels.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";

export type {
  CommandPaletteCommandItem,
  CommandPaletteItem,
  MenuSeparatorItem,
} from "@gridra-ui/headless";

type CommandPaletteSize = ComponentSize;

// HTML属性とぶつかるonChange/titleは、検索queryと見出しの意味に合わせて独自propsとして定義する。
// HTML属性のonSelectは文字の選択で呼ばれる。項目のonSelectと取り違えないように外す。
export interface CommandPaletteProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange" | "onSelect" | "title"
> {
  /** 押すとパレットを開く要素。テーマと閉じた後のfocusもここから引き継ぐ。 */
  trigger?: ReactElement<Record<string, unknown>>;
  theme?: ThemeName;
  items: CommandPaletteItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  placeholder?: string;
  title?: ReactNode;
  empty?: ReactNode;
  size?: CommandPaletteSize;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (next: string, previous: string) => void;
  closeOnSelect?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  showCloseButton?: boolean;
  /** 閉じるボタンの名前。ほかの文言は同じ名前のpropsで指定する。 */
  labels?: Partial<Pick<Labels["commandPalette"], "close">>;
}

export function CommandPalette({
  className,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  closeOnSelect = true,
  defaultOpen = false,
  defaultQuery = "",
  empty,
  items,
  labels,
  onOpenChange,
  onQueryChange,
  open,
  placeholder,
  query,
  showCloseButton = true,
  size = "md",
  style,
  title,
  theme,
  trigger,
  ...props
}: CommandPaletteProps) {
  const text = mergeLabels<Labels["commandPalette"]>(useLabels().commandPalette, labels);
  // nullを渡した時は何も表示しないので、undefinedの時だけ置き換える。
  const titleContent = title === undefined ? text.title : title;
  const emptyContent = empty === undefined ? text.empty : empty;
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    titleId,
    filteredCommands,
    enabledIds,
    activeIndex,
    close,
    getBackdropProps,
    getInputProps,
    getItemProps,
    getContentProps,
    getTriggerProps,
  } = useCommandPalette({
    items,
    open,
    defaultOpen,
    onOpenChange,
    query,
    defaultQuery,
    onQueryChange,
    closeOnSelect,
    closeOnEscape,
    closeOnOutsidePress,
    id: props.id,
  });
  const portalTheme = usePortalTheme(
    triggerRef,
    theme,
    isOpen && portalMounted,
  );
  const dialogClassName = cx(
    "gridra-command-palette",
    `gridra-command-palette--${size}`,
    className,
  );

  const backdropClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-command-palette__backdrop",
  );
  const portalTarget = getPortalTarget();

  // グループ表示は描画構造だけの責務。検索・disabled判定済みのfilteredCommandsを並べ替えずにまとめる。
  const groups = useMemo(() => {
    const map = new Map<string, CommandPaletteCommandItem[]>();
    for (const item of filteredCommands) {
      const key = item.group ?? "";
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }

    return Array.from(map.entries());
  }, [filteredCommands]);

  const hasGrouping = groups.some(([key]) => key !== "");

  const renderItem = (item: CommandPaletteCommandItem) => {
    const isActive = enabledIds[activeIndex] === item.id;

    return (
      <button
        {...getItemProps(item.id)}
        className={cx(
          "gridra-command-palette__item",
          item.disabled ? "gridra-command-palette__item--disabled" : null,
          item.destructive ? "gridra-command-palette__item--destructive" : null,
          isActive ? "gridra-command-palette__item--active" : null,
        )}
        key={item.id}
      >
        <span className="gridra-command-palette__item-label">{item.label}</span>
        {item.description ? (
          <span className="gridra-command-palette__item-desc">
            {item.description}
          </span>
        ) : null}
      </button>
    );
  };

  // 結果なし、グループ表示、フラット表示の順に判定して一覧の中身を決める。
  const renderList = () => {
    if (filteredCommands.length === 0) {
      return <div className="gridra-command-palette__empty">{emptyContent}</div>;
    }

    if (!hasGrouping) {
      return filteredCommands.map(renderItem);
    }

    return groups.map(([group, groupItems]) => (
      <div
        className="gridra-command-palette__group"
        key={group || "__ungrouped"}
      >
        {group ? (
          <div className="gridra-command-palette__group-label">{group}</div>
        ) : null}
        {groupItems.map(renderItem)}
      </div>
    ));
  };

  const triggerElement = isValidElement(trigger)
    ? cloneElement(
        trigger,
        getTriggerProps<HTMLElement>({
          ...trigger.props,
          ref: getChildRef<HTMLElement>(trigger),
        }),
      )
    : null;
  const palette = isOpen && portalMounted && portalTarget
    ? createPortal(
        <div
          {...getBackdropProps({
            className: backdropClassName,
            style: portalTheme.style,
          })}
        >
          <div
            {...getContentProps(props)}
            className={dialogClassName}
            style={style}
          >
            <header className="gridra-command-palette__header">
              <h2 className="gridra-command-palette__title" id={titleId}>
                {titleContent}
              </h2>
              {showCloseButton ? (
                <button
                  aria-label={text.close}
                  className="gridra-command-palette__close"
                  onClick={close}
                  type="button"
                >
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}
            </header>
            <div className="gridra-command-palette__search">
              <input
                {...getInputProps({ placeholder: placeholder ?? text.placeholder })}
                className="gridra-command-palette__input"
              />
            </div>
            <div className="gridra-command-palette__list">{renderList()}</div>
          </div>
        </div>,
        portalTarget,
      )
    : null;

  return (
    <>
      {triggerElement}
      {palette}
    </>
  );
}
