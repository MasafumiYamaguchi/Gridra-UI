import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraResizeHandlePosition =
  | "right"
  | "bottom"
  | "bottom-right"
  | "inline";

export interface GridraResizeHandleProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  // positionは見た目とカーソル方向を決め、実際のリサイズ処理は利用側の操作Hookなどに委ねる。
  position?: GridraResizeHandlePosition;
}

export function GridraResizeHandle({
  children,
  className,
  position = "bottom-right",
  ...props
}: GridraResizeHandleProps) {
  const handleClassName = cx(
    "gridra-resize-handle",
    `gridra-resize-handle--${position}`,
    className,
  );

  // 装飾だけの場合は支援技術から隠し、childrenがあれば内容を読めるようにする。
  return (
    <span aria-hidden={children ? undefined : true} className={handleClassName} {...props}>
      {children ?? <span className="gridra-resize-handle__corner" />}
    </span>
  );
}
