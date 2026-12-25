import { getGridraIconButtonProps } from "@gridra-ui/headless";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraSpinner } from "../GridraSpinner/index.js";

export type GridraIconButtonSize = "sm" | "md" | "lg";

export type GridraIconButtonVariant = "default" | "primary" | "ghost";

export interface GridraIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  label: string;
  pressed?: boolean;
  size?: GridraIconButtonSize;
  variant?: GridraIconButtonVariant;
}

export const GridraIconButton = forwardRef<HTMLButtonElement, GridraIconButtonProps>(function GridraIconButton({
  children,
  className,
  disabled,
  label,
  loading = false,
  pressed,
  size = "md",
  title,
  type = "button",
  variant = "default",
  ...props
}, ref) {
  const iconButtonClassName = cx(
    "gridra-icon-button",
    `gridra-icon-button--${variant}`,
    `gridra-icon-button--${size}`,
    pressed && "gridra-icon-button--pressed",
    loading && "gridra-icon-button--loading",
    className,
  );
  // loading中はchildrenを表示せず、labelの先頭文字を表示する
  // aria-hiddenをtrueにすることで、スクリーンリーダーがchildrenを読み上げないようにする
  const icon: ReactNode = loading ? (
    <GridraSpinner aria-hidden="true" label="Loading" size="sm" />
  ) : (
    (children ?? label.slice(0, 1))
  );

  return (
    <button
      {...getGridraIconButtonProps({
        label,
        title,
        loading,
        pressed,
        disabled,
        type,
        ...props,
      })}
      className={iconButtonClassName}
      ref={ref}
    >
      {icon}
    </button>
  );
});
