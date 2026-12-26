import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type { NodePlacement } from "@gridra-ui/headless";

/** 見た目を担当するbutton。配置と操作は通常のDOM propsとして受け取る。 */
export interface CanvasNodeProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  connectionHandles?: ReactNode;
  dragHandle?: ReactNode;
  resizeHandle?: ReactNode;
}

export const CanvasNode = forwardRef<HTMLButtonElement, CanvasNodeProps>(
  function CanvasNode({ children, className, connectionHandles, dragHandle, resizeHandle,
    type = "button", ...props }, ref) {
    return (
      <button {...props} ref={ref} type={type} className={cx("gridra-node", className)}>
        {dragHandle}
        <div className="gridra-node__label">{children}</div>
        {connectionHandles}
        {resizeHandle}
      </button>
    );
  },
);
