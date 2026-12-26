import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { CanvasNodeDisabledContext } from "../../internal/canvasHandle.js";
import { cx } from "../../internal/classNames.js";

export type { Cell } from "@gridra-ui/headless";

/**
 * 選ぶボタンと各ハンドルを並べた見た目。classNameとstyleは外枠に、それ以外の属性とrefはボタンに付く。
 * hoverと右クリックだけは、ハンドルの上でも受け取れるように外枠で受ける。
 */
export interface CanvasNodeProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  connectionHandles?: ReactNode;
  dragHandle?: ReactNode;
  resizeHandle?: ReactNode;
}

export const CanvasNode = forwardRef<HTMLButtonElement, CanvasNodeProps>(
  function CanvasNode({ children, className, connectionHandles, dragHandle, resizeHandle,
    onContextMenu, onMouseEnter, onMouseLeave, onPointerEnter, onPointerLeave,
    style, type = "button", ...props }, ref) {
    const pressed = props["aria-pressed"];
    const selected = pressed === true || pressed === "true";
    const disabled = props.disabled === true || props["aria-disabled"] === true || props["aria-disabled"] === "true";
    // 型はボタンのイベントだが、currentTargetは外枠になる。
    const nodeEvents = { onContextMenu, onMouseEnter, onMouseLeave, onPointerEnter, onPointerLeave } as
      unknown as HTMLAttributes<HTMLDivElement>;

    return (
      <div className={cx("gridra-node", selected && "gridra-node--selected", className)}
        style={style} {...nodeEvents}>
        <button {...props} ref={ref} type={type} className="gridra-node__select">
          <span className="gridra-node__label">{children}</span>
        </button>
        <CanvasNodeDisabledContext.Provider value={disabled}>
          {dragHandle ? <span className="gridra-node__drag">{dragHandle}</span> : null}
          {connectionHandles}
          {resizeHandle}
        </CanvasNodeDisabledContext.Provider>
      </div>
    );
  },
);
