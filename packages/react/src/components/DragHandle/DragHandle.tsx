import type { HTMLAttributes, ReactNode } from "react";
import { useHandleAttributes } from "../../internal/canvasHandle.js";
import { cx } from "../../internal/classNames.js";

type DragHandlePosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "inline";

export interface DragHandleProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  position?: DragHandlePosition;
}

export function DragHandle({
  children,
  className,
  position = "top-left",
  ...props
}: DragHandleProps) {
  // DragHandleは操作開始点の見た目だけを担当し、ドラッグ状態や座標計算は利用側の操作Hookなどに委ねる。
  const attributes = useHandleAttributes(props, children);
  const handleClassName = cx(
    "gridra-drag-handle",
    `gridra-drag-handle--${position}`,
    className,
  );

  return (
    <span
      {...attributes}
      className={handleClassName}
    >
      {children ?? <span className="gridra-drag-handle__grip" />}
    </span>
  );
}
