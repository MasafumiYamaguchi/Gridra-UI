/* CanvasNodeの中に置くハンドルが、共通で使う属性。 */
import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";

/** 操作できないCanvasNodeの中にあるかどうか。 */
export const CanvasNodeDisabledContext = createContext(false);

/** useCanvasのgetterを渡したハンドルは操作できる要素に、何も渡さないハンドルは飾りにする。 */
export function useHandleAttributes(
  props: HTMLAttributes<HTMLSpanElement>,
  children: ReactNode,
): HTMLAttributes<HTMLSpanElement> {
  const disabled = useContext(CanvasNodeDisabledContext) && props.role !== undefined;

  return {
    "aria-hidden": children || props.role ? undefined : true,
    ...props,
    ...(disabled ? { "aria-disabled": true, tabIndex: -1 } : {}),
  };
}
