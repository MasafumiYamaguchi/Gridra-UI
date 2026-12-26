import { getButtonProps, type ComponentSize } from "@gridra-ui/headless";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { Spinner } from "../Spinner/index.js";

type ButtonSize = ComponentSize;

type ButtonVariant = "default" | "primary" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  loading?: boolean;
  pressed?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  children,
  className,
  disabled,
  fullWidth = false,
  loading = false,
  pressed,
  size = "md",
  type = "button",
  variant = "default",
  ...props
}, ref) {
  const buttonClassName = cx(
    "gridra-button",
    `gridra-button--${variant}`,
    `gridra-button--${size}`,
    pressed && "gridra-button--pressed",
    fullWidth && "gridra-button--full-width",
    loading && "gridra-button--loading",
    className,
  );

  return (
    <button
      {...getButtonProps({ loading, pressed, disabled, type, ...props })}
      className={buttonClassName}
      ref={ref}
    >
      {loading ? (
        <Spinner aria-hidden="true" label="Loading" size="sm" />
      ) : null}
      {children}
    </button>
  );
});
