import type { Tone } from "@gridra-ui/headless";
import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

type BadgeShape = "square" | "rounded" | "pill";
type BadgeSize = "sm" | "md";
type BadgeVariant = "solid" | "outline";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  shape?: BadgeShape;
  size?: BadgeSize;
  tone?: Tone;
  variant?: BadgeVariant;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({
  className,
  shape = "square",
  size = "md",
  tone = "neutral",
  variant = "solid",
  ...props
}, ref) {
  // Badgeは状態を持たない表示プリミティブなので、tone/size/shapeをclassへ写すだけに留める。
  const badgeClassName = cx(
    "gridra-badge",
    `gridra-badge--${tone}`,
    `gridra-badge--${size}`,
    `gridra-badge--${shape}`,
    `gridra-badge--${variant}`,
    className,
  );

  return <span className={badgeClassName} {...props} ref={ref} />;
});
