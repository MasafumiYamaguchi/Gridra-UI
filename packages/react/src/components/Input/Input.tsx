import { resolveAriaInvalid, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";
import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { withValueChange } from "../../internal/valueChange.js";

type InputSize = ComponentSize;

// HTML属性とぶつかるため、InputHTMLAttributesからsizeを除外して独自定義する
export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  invalid?: boolean;
  /** 入力された文字列だけを受け取る。イベントが必要な時はonChangeを使う。 */
  onValueChange?: (next: string) => void;
  size?: InputSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  inputProps,
  ref,
) {
  const {
    "aria-invalid": ariaInvalid,
    className,
    invalid = false,
    onChange,
    onValueChange,
    size = "md",
    type = "text",
    ...props
  } = useFieldControl(inputProps, {
    supportsInvalid: true,
    isHidden: inputProps.type === "hidden",
  });

  return (
    <input
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-input", `gridra-input--${size}`, className)}
      type={type}
      {...props}
      onChange={withValueChange(onChange, onValueChange, (input) => input.value)}
      ref={ref}
    />
  );
});
