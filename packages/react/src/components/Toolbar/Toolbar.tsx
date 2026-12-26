import {
  getToolbar,
  type ToolbarItem,
} from "@gridra-ui/headless";
import { Fragment, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { Button, type ButtonProps } from "../Button/index.js";

export type { ToolbarItem };

// HTML属性のonSelectは文字の選択で呼ばれる。項目のonSelectと取り違えないように外す。
export interface ToolbarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  items?: ToolbarItem[];
  renderItem?: (
    item: ToolbarItem,
    context: { key: string },
  ) => ReactNode;
}

export function Toolbar({
  children,
  className,
  items = [],
  renderItem,
  ...props
}: ToolbarProps) {
  const toolbar = getToolbar({ items });

  return (
    <div
      className={cx("gridra-toolbar", className)}
      {...toolbar.rootProps}
      {...props}
    >
      {/* itemsを既定ButtonまたはrenderItemへ変換し、追加のchildrenも同じ列へ合成する。 */}
      {items.map((item) => (
        <Fragment key={item.id}>
          {renderItem ? (
            renderItem(item, { key: item.id })
          ) : (
            <ToolbarButton {...toolbar.getItemProps(item.id)}>
              {item.label}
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
