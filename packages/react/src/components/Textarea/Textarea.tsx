import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { resolveAriaInvalid } from "@gridra-ui/headless";

type TextareaSize = "sm" | "md" | "lg";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  size?: TextareaSize;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({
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
