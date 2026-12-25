import { getGridraSwitchProps } from "@gridra-ui/headless";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraSwitchSize = "sm" | "md" | "lg";

export interface GridraSwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "role"
> {
  checked?: boolean;
  description?: ReactNode;
  invalid?: boolean;
  label?: string;
  onCheckedChange?: (checked: boolean) => void;
  size?: GridraSwitchSize;
}

export const GridraSwitch = forwardRef<HTMLButtonElement, GridraSwitchProps>(function GridraSwitch({
  checked = false,
  className,
  description,
  invalid = false,
  label,
  onCheckedChange,
  onClick,
  size = "md",
  type = "button",
  ...props
}, ref) {
  // checkedは外部が保持するcontrolled値で、コンポーネント内では反転後の値だけを通知する。
  const switchClassName = cx(
    "gridra-switch",
    `gridra-switch--${size}`,
    checked && "gridra-switch--checked",
    invalid && "gridra-switch--invalid",
    className,
  );

  return (
    <button
      {...getGridraSwitchProps({
        checked,
        invalid,
        onCheckedChange,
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
