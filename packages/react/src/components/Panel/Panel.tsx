import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { getHeadingTag, type HeadingLevel } from "../../internal/heading.js";

// パネルのコンポーネントに必要なプロパティを定義するインターフェース
export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  actions?: ReactNode;
  headingLevel?: HeadingLevel;
}

export function Panel({
  children,
  className,
  title,
  actions,
  headingLevel = 2,
  ...props
}: PanelProps) {
  const Heading = getHeadingTag(headingLevel);

  return (
    <aside className={cx("gridra-panel", className)} {...props}>
      {/* 見出しも操作もない場合は、空のヘッダー領域を作らない。 */}
      {(title || actions) && (
        <div className="gridra-panel__header">
          {title && <Heading className="gridra-panel__title">{title}</Heading>}
          {actions && <div className="gridra-panel__actions">{actions}</div>}
        </div>
      )}
      <div className="gridra-panel__body">{children}</div>
    </aside>
  );
}
