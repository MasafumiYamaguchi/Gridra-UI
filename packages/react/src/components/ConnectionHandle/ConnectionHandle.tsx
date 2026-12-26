import type { ConnectionHandleKind } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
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
  const handleClassName = cx(
    "gridra-connection-handle",
    `gridra-connection-handle--${kind}`,
    `gridra-connection-handle--${position}`,
    active ? "gridra-connection-handle--active" : null,
    className,
  );

  return (
    <span
      aria-hidden={children ? undefined : true}
      className={handleClassName}
      data-gridra-connection-kind={kind}
      {...props}
    >
      {children ?? <span className="gridra-connection-handle__dot" />}
    </span>
  );
}
