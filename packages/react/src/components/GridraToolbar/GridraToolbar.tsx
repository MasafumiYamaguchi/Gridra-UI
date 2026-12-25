import {
  getGridraToolbar,
  type GridraToolbarAction,
} from "@gridra-ui/headless";
import { Fragment, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraButton, type GridraButtonProps } from "../GridraButton/index.js";

export type { GridraToolbarAction };

export interface GridraToolbarProps extends HTMLAttributes<HTMLDivElement> {
  actions?: GridraToolbarAction[];
  onAction?: (id: string) => void;
  renderAction?: (
    action: GridraToolbarAction,
    context: { key: string },
  ) => ReactNode;
}

export function GridraToolbar({
  actions = [],
  children,
  className,
  onAction,
  renderAction,
  ...props
}: GridraToolbarProps) {
  const toolbar = getGridraToolbar({ actions, onAction });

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
            <GridraToolbarButton {...toolbar.getActionProps(action.id)}>
              {action.label}
            </GridraToolbarButton>
          )}
        </Fragment>
      ))}
      {children}
    </div>
  );
}

export const GridraToolbarButton = forwardRef<HTMLButtonElement, GridraButtonProps>(function GridraToolbarButton({
  className,
  ...props
}, ref) {
  // GridraButtonのAPIを保ったまま、Toolbar内専用のclassだけを追加する。
  return (
    <GridraButton
      className={cx("gridra-toolbar__button", className)}
      {...props}
      ref={ref}
    />
  );
});
