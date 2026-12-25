import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { resolveAriaInvalid } from "@gridra-ui/headless";

export type GridraTextareaSize = "sm" | "md" | "lg";

export interface GridraTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  size?: GridraTextareaSize;
}

export const GridraTextarea = forwardRef<HTMLTextAreaElement, GridraTextareaProps>(function GridraTextarea({
  "aria-invalid": ariaInvalid,
  className,
  invalid = false,
  size = "md",
  ...props
}, ref) {
  // ネイティブtextareaの挙動を保ち、invalid状態とサイズvariantだけを共通化する。
  return (
    <textarea
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-textarea", `gridra-textarea--${size}`, className)}
      {...props}
      ref={ref}
    />
  );
});
