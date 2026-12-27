import type { HTMLAttributes, ReactNode } from "react";
import { useHandleAttributes } from "../../internal/canvasHandle.js";
import { cx } from "../../internal/classNames.js";

type ResizeHandlePosition =
  | "right"
  | "bottom"
  | "bottom-right"
  | "inline";

export interface ResizeHandleProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  // positionは見た目とカーソル方向を決め、実際のリサイズ処理は利用側の操作Hookなどに委ねる。
  position?: ResizeHandlePosition;
}

export function ResizeHandle({
  children,
  className,
  position = "bottom-right",
  ...props
}: ResizeHandleProps) {
  const attributes = useHandleAttributes(props, children);
  const handleClassName = cx(
    "gridra-resize-handle",
    `gridra-resize-handle--${position}`,
    className,
  );

  // 装飾だけの場合は支援技術から隠し、childrenがあれば内容を読めるようにする。
  return (
    <span {...attributes} className={handleClassName}>
      {children ?? <span className="gridra-resize-handle__corner" />}
    </span>
  );
}
