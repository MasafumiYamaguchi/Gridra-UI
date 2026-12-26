import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes } from "react";
import { getButtonProps } from "../forms/getButtonProps.js";
import { composeHandlers } from "../internal/composeHandlers.js";

export interface ToolbarItem {
  id: string;
  label: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
}

/**
 * 操作のメタデータを独自buttonに接続する。フォーカス移動はnativeのTab順序を使う。
 * `getActionProps` は、actionsに存在しないidと `disabled` なactionをdisabledとして扱い、onActionも呼ばない。
 */
export function getToolbar({
  actions = [],
  onAction,
}: { actions?: ToolbarItem[]; onAction?: (id: string) => void } = {}) {
  const getActionProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ) => {
    const action = actions.find((action) => action.id === id);

    return getButtonProps({
      pressed: action?.pressed,
      ...props,
      disabled: !action || action.disabled || props.disabled,
      onClick: composeHandlers(props.onClick, () => {
        if (action && !action.disabled && !props.disabled) onAction?.(id);
      }),
    });
  };

  return {
    rootProps: { role: "toolbar" } satisfies HTMLAttributes<HTMLElement>,
    getActionProps,
  };
}
