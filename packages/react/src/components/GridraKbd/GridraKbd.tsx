import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraKbdSize = "sm" | "md";

export interface GridraKbdProps extends HTMLAttributes<HTMLElement> {
  size?: GridraKbdSize;
}

export const GridraKbd = forwardRef<HTMLElement, GridraKbdProps>(function GridraKbd({
  className,
  size = "md",
  ...props
}, ref) {
  const rootClassName = cx(
    "gridra-kbd",
    `gridra-kbd--${size}`,
    className,
  );

  // kbdタグなんてあるんだね
  return <kbd className={rootClassName} {...props} ref={ref} />;
});
