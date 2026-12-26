import { getSwitchProps, useControllableValue, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type SwitchSize = ComponentSize;

export interface SwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "role"
> {
  checked?: boolean;
  /** checkedを渡さない時の最初の状態。 */
  defaultChecked?: boolean;
  description?: ReactNode;
  invalid?: boolean;
  label?: ReactNode;
  onCheckedChange?: (next: boolean) => void;
  size?: SwitchSize;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  switchProps,
  ref,
) {
  const {
    checked: checkedProp,
    className,
    defaultChecked = false,
    description,
    invalid = false,
    label,
    onCheckedChange,
    onClick,
    size = "md",
    type = "button",
    ...props
  } = useFieldControl(switchProps, {
    supportsInvalid: true,
    usesAriaRequired: true,
  });
  const [checked, setChecked] = useControllableValue(
    checkedProp,
    defaultChecked,
    (next) => onCheckedChange?.(next),
  );
  const switchClassName = cx(
    "gridra-switch",
    `gridra-switch--${size}`,
    checked && "gridra-switch--checked",
    invalid && "gridra-switch--invalid",
    className,
  );

  return (
    <button
      {...getSwitchProps({
        checked,
        invalid,
        onCheckedChange: setChecked,
        onClick,
        type,
        ...props,
      })}
      className={switchClassName}
      ref={ref}
    >
      {/* trackとthumbは装飾として隠し、状態はroleとaria-checkedで伝える。 */}
      <span className="gridra-switch__track" aria-hidden="true">
        <span className="gridra-switch__thumb" />
      </span>
      {label || description ? (
        <span className="gridra-switch__content">
          {label ? <span className="gridra-switch__label">{label}</span> : null}
          {description ? (
            <span className="gridra-switch__description">{description}</span>
          ) : null}
        </span>
      ) : null}
    </button>
  );
});
