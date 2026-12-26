import { getIconButtonProps, type ComponentSize } from "@gridra-ui/headless";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { Spinner } from "../Spinner/index.js";

type IconButtonSize = ComponentSize;

type IconButtonVariant = "default" | "primary" | "ghost";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  label: string;
  pressed?: boolean;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({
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
    <Spinner aria-hidden="true" label="Loading" size="sm" />
  ) : (
    (children ?? label.slice(0, 1))
  );

  return (
    <button
      {...getIconButtonProps({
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
