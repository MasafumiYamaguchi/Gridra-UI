import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes } from "react";
import { getButtonProps } from "../forms/getButtonProps.js";
import { composeHandlers } from "../internal/composeHandlers.js";

export interface ToolbarItem {
  id: string;
  label: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
  /** 項目を実行した時の処理。 */
  onSelect?: () => void;
}

/**
 * 操作のメタデータを独自buttonに接続する。フォーカス移動はnativeのTab順序を使う。
 * `getItemProps` は、itemsに存在しないidと `disabled` な項目をdisabledとして扱い、onSelectも呼ばない。
 */
export function getToolbar({
  items = [],
}: { items?: ToolbarItem[] } = {}) {
  const getItemProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ) => {
    const item = items.find((item) => item.id === id);

    return getButtonProps({
      pressed: item?.pressed,
      ...props,
      disabled: !item || item.disabled || props.disabled,
      onClick: composeHandlers(props.onClick, () => {
        if (item && !item.disabled && !props.disabled) item.onSelect?.();
      }),
    });
  };

  return {
    rootProps: { role: "toolbar" } satisfies HTMLAttributes<HTMLElement>,
    getItemProps,
  };
}
