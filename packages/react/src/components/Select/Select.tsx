import { forwardRef, type SelectHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { withValueChange } from "../../internal/valueChange.js";
import { resolveAriaInvalid, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";

type SelectSize = ComponentSize;

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  invalid?: boolean;
  /** 選ばれた値だけを受け取る。multipleで複数の値が必要な時はonChangeを使う。 */
  onValueChange?: (next: string) => void;
  size?: SelectSize;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  selectProps,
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
  } = useFieldControl(selectProps, { supportsInvalid: true });

  // ネイティブselectを維持し、invalid状態とサイズvariantだけを共通化する。
  return (
    <select
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-select", `gridra-select--${size}`, className)}
      {...props}
      onChange={withValueChange(onChange, onValueChange, (select) => select.value)}
      ref={ref}
    />
  );
});
