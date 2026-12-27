import type { ConnectionHandleKind } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { useHandleAttributes } from "../../internal/canvasHandle.js";
import { cx } from "../../internal/classNames.js";

type ConnectionHandlePosition =
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "inline";

export type { ConnectionHandleKind } from "@gridra-ui/headless";

export interface ConnectionHandleProps extends HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
  children?: ReactNode;
  kind?: ConnectionHandleKind;
  position?: ConnectionHandlePosition;
}

export function ConnectionHandle({
  active = false,
  children,
  className,
  kind = "output",
  position = "right",
  ...props
}: ConnectionHandleProps) {
  // 接続処理の状態は利用側と操作Hookが持ち、Handleはkind/position/activeをDOM属性とclassで表すだけにする。
  const attributes = useHandleAttributes(props, children);
  const handleClassName = cx(
    "gridra-connection-handle",
    `gridra-connection-handle--${kind}`,
    `gridra-connection-handle--${position}`,
    active ? "gridra-connection-handle--active" : null,
    className,
  );

  return (
    <span
      data-gridra-connection-kind={kind}
      {...attributes}
      className={handleClassName}
    >
      {children ?? <span className="gridra-connection-handle__dot" />}
    </span>
  );
}
