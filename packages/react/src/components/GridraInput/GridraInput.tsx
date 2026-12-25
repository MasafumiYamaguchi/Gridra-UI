import {
  resolveAriaInvalid,
  useControlDescriptionIds,
} from "@gridra-ui/headless";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraField } from "../GridraField/index.js";

export type GridraInputSize = "sm" | "md" | "lg";

// HTML属性とぶつかるため、InputHTMLAttributesからsizeを除外して独自定義する
export interface GridraInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  invalid?: boolean;
  label?: ReactNode;
  size?: GridraInputSize;
}

export const GridraInput = forwardRef<HTMLInputElement, GridraInputProps>(function GridraInput({
  "aria-invalid": ariaInvalid,
  className,
  invalid = false,
  label,
  size = "md",
  type = "text",
  ...props
}, ref) {
  const { controlId } = useControlDescriptionIds(props.id, false);
  const input = (
    <input
      aria-invalid={resolveAriaInvalid(ariaInvalid, invalid)}
      className={cx("gridra-input", `gridra-input--${size}`, className)}
      type={type}
      {...(label != null ? { ...props, id: controlId } : props)}
      ref={ref}
    />
  );

  if (label == null) {
    return input;
  }

  return (
    <GridraField
      disabled={Boolean(props.disabled)}
      htmlFor={controlId}
      label={label}
      required={Boolean(props.required)}
    >
      {input}
    </GridraField>
  );
});
