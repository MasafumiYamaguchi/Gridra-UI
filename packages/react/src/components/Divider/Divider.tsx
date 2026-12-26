import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

type DividerOrientation = "horizontal" | "vertical";
type DividerSpacing = "none" | "sm" | "md" | "lg";
type DividerEmphasis = "default" | "strong" | "muted";

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  inset?: boolean;
  orientation?: DividerOrientation;
  spacing?: DividerSpacing;
  emphasis?: DividerEmphasis;
}

export function Divider({
  className,
  inset = false,
  orientation = "horizontal",
  spacing = "sm",
  emphasis = "default",
  ...props
}: DividerProps) {
  // 視覚的な線でも支援技術にはseparatorとして伝わるよう、orientationをARIAにも反映する。
  const dividerClassName = cx(
    "gridra-divider",
    `gridra-divider--${orientation}`,
    `gridra-divider--${spacing}`,
    `gridra-divider--${emphasis}`,
    inset ? "gridra-divider--inset" : null,
    className,
  );

  return (
    <hr
      aria-orientation={orientation}
      className={dividerClassName}
      role="separator"
      {...props}
    />
  );
}
