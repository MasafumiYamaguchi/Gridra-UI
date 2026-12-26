import { resolveAriaInvalid } from "@gridra-ui/headless";
import { useControlDescriptionIds } from "@gridra-ui/headless/internal";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { Field } from "../Field/index.js";

type InputSize = "sm" | "md" | "lg";

// HTML属性とぶつかるため、InputHTMLAttributesからsizeを除外して独自定義する
export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  invalid?: boolean;
  label?: ReactNode;
  size?: InputSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({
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
    <Field
      disabled={Boolean(props.disabled)}
      htmlFor={controlId}
      label={label}
      required={Boolean(props.required)}
    >
      {input}
    </Field>
  );
});
