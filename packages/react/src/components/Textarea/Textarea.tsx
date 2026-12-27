import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { withValueChange } from "../../internal/valueChange.js";
import { resolveAriaInvalid, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";

type TextareaSize = ComponentSize;

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** 入力された文字列だけを受け取る。イベントが必要な時はonChangeを使う。 */
  onValueChange?: (next: string) => void;
  size?: TextareaSize;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  textareaProps,
  ref,
) {
  const {
    "aria-invalid": ariaInvalid,
    className,
    invalid = false,
    onChange,
    onValueChange,
    size = "md",
    ...props
  } = useFieldControl(textareaProps, { supportsInvalid: true });

  // ネイティブtextareaの挙動を保ち、invalid状態とサイズvariantだけを共通化する。
  return (
    <textarea
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-textarea", `gridra-textarea--${size}`, className)}
      {...props}
      onChange={withValueChange(onChange, onValueChange, (textarea) => textarea.value)}
      ref={ref}
    />
  );
});
