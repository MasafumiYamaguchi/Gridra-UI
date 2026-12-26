import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

type KbdSize = "sm" | "md";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  size?: KbdSize;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({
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
