import { getGridraButtonProps } from "@gridra-ui/headless";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraSpinner } from "../GridraSpinner/index.js";

export type GridraButtonSize = "sm" | "md" | "lg";

export type GridraButtonVariant = "default" | "primary" | "ghost";

export interface GridraButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  loading?: boolean;
  pressed?: boolean;
  size?: GridraButtonSize;
  variant?: GridraButtonVariant;
}

export const GridraButton = forwardRef<HTMLButtonElement, GridraButtonProps>(function GridraButton({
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
      {...getGridraButtonProps({ loading, pressed, disabled, type, ...props })}
      className={buttonClassName}
      ref={ref}
    >
      {loading ? (
        <GridraSpinner aria-hidden="true" label="Loading" size="sm" />
      ) : null}
      {children}
    </button>
  );
});
