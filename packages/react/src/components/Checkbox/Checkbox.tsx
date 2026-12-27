import { useCheckbox, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { withValueChange } from "../../internal/valueChange.js";

type CheckboxSize = ComponentSize;

// native inputのsize/typeと衝突するpropsは、Checkbox側の見た目・意味として管理する。
export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  description?: ReactNode;
  invalid?: boolean;
  label?: ReactNode;
  /** チェックの有無だけを受け取る。イベントが必要な時はonChangeを使う。 */
  onCheckedChange?: (next: boolean) => void;
  size?: CheckboxSize;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  checkboxProps,
  ref,
) {
  const {
    "aria-invalid": ariaInvalid,
    className,
    description,
    invalid = false,
    label,
    onChange,
    onCheckedChange,
    size = "md",
    ...props
  } = useFieldControl(checkboxProps, {
    supportsInvalid: true,
    hasControlDescription: Boolean(checkboxProps.description),
  });
  // id/descriptionId/aria-invalidの解決はuseCheckboxに任せ、Checkbox本体はlabel構造と見た目に集中する。
  const { descriptionId, inputProps } = useCheckbox({
    inputProps: {
      ...props,
      "aria-invalid": ariaInvalid,
      onChange: withValueChange(onChange, onCheckedChange, (input) => input.checked),
    },
    hasDescription: Boolean(description),
    invalid,
  });
  const checkboxClassName = cx(
    "gridra-checkbox",
    `gridra-checkbox--${size}`,
    invalid && "gridra-checkbox--invalid",
    className,
  );

  return (
    <label className={checkboxClassName}>
      <input className="gridra-checkbox__input" {...inputProps} ref={ref} />
      <span className="gridra-checkbox__mark" aria-hidden="true" />
      {label || description ? (
        <span className="gridra-checkbox__content">
          {label ? (
            <span className="gridra-checkbox__label">{label}</span>
          ) : null}
          {description ? (
            <span
              id={descriptionId}
              className="gridra-checkbox__description"
              aria-hidden="true"
            >
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
});
