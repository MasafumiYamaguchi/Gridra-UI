import {
  getToolbar,
  type ToolbarItem,
} from "@gridra-ui/headless";
import { Fragment, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { Button, type ButtonProps } from "../Button/index.js";

export type { ToolbarItem };

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  actions?: ToolbarItem[];
  onAction?: (id: string) => void;
  renderAction?: (
    action: ToolbarItem,
    context: { key: string },
  ) => ReactNode;
}

export function Toolbar({
  actions = [],
  children,
  className,
  onAction,
  renderAction,
  ...props
}: ToolbarProps) {
  const toolbar = getToolbar({ actions, onAction });

  return (
    <div
      className={cx("gridra-toolbar", className)}
      {...toolbar.rootProps}
      {...props}
    >
      {/* actionsを既定ButtonまたはrenderActionへ変換し、追加のchildrenも同じ列へ合成する。 */}
      {actions.map((action) => (
        <Fragment key={action.id}>
          {renderAction ? (
            renderAction(action, { key: action.id })
          ) : (
            <ToolbarButton {...toolbar.getActionProps(action.id)}>
              {action.label}
            </ToolbarButton>
          )}
        </Fragment>
      ))}
      {children}
    </div>
  );
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ButtonProps>(function ToolbarButton({
  className,
  ...props
}, ref) {
  // ButtonのAPIを保ったまま、Toolbar内専用のclassだけを追加する。
  return (
    <Button
      className={cx("gridra-toolbar__button", className)}
      {...props}
      ref={ref}
    />
  );
});
