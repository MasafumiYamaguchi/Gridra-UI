import { forwardRef, type SelectHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { resolveAriaInvalid } from "@gridra-ui/headless";

export type GridraSelectSize = "sm" | "md" | "lg";

export interface GridraSelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  invalid?: boolean;
  size?: GridraSelectSize;
}

export const GridraSelect = forwardRef<HTMLSelectElement, GridraSelectProps>(function GridraSelect({
  "aria-invalid": ariaInvalid,
  className,
  invalid = false,
  size = "md",
  ...props
}, ref) {
  // ネイティブselectを維持し、invalid状態とサイズvariantだけを共通化する。
  return (
    <select
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-select", `gridra-select--${size}`, className)}
      {...props}
      ref={ref}
    />
  );
});
