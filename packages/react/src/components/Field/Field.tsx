import { useField } from "@gridra-ui/headless";
import {
  cloneElement,
  type AriaAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx } from "../../internal/classNames.js";
import { Checkbox } from "../Checkbox/index.js";
import { ErrorMessage } from "../ErrorMessage/index.js";
import { Input } from "../Input/index.js";
import { Label } from "../Label/index.js";
import { Radio } from "../Radio/index.js";
import { Select } from "../Select/index.js";
import { Switch } from "../Switch/index.js";
import { Textarea } from "../Textarea/index.js";

export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Recommended single-control composition. The control must forward id and ARIA attributes to a labelable element. */
  control?: ReactElement;
  disabled?: boolean;
  error?: ReactNode;
  errorId?: string;
  hint?: ReactNode;
  hintId?: string;
  htmlFor?: string;
  label: ReactNode;
  orientation?: "vertical" | "horizontal";
  required?: boolean;
}

interface ControlProps extends AriaAttributes {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  description?: ReactNode;
}

const invalidControls = new Set<unknown>([
  Input,
  Textarea,
  Select,
  Checkbox,
  Radio,
  Switch,
]);

export function Field({
  children,
  className,
  control,
  disabled = false,
  error,
  errorId,
  hint,
  hintId,
  htmlFor,
  label,
  orientation = "vertical",
  required = false,
  ...props
}: FieldProps) {
  const {
    resolvedDisabled,
    resolvedRequired,
    controlBindings,
    labelProps,
    hintProps,
    errorProps,
  } = useField({
    controlProps: control?.props as ControlProps | undefined,
    hasControl: Boolean(control),
    htmlFor,
    hintId,
    errorId,
    hasHint: Boolean(hint),
    hasError: Boolean(error),
    disabled,
    required,
    usesAriaRequired:
      control?.type === Switch || control?.type === "button",
    supportsInvalid: invalidControls.has(control?.type),
    hasControlDescription: Boolean(
      control &&
      (control.type === Checkbox || control.type === Radio) &&
      (control.props as ControlProps).description,
    ),
  });
  const linkedControl = control
    ? cloneElement(control as ReactElement<ControlProps>, controlBindings)
    : children;
  const fieldClassName = cx(
    "gridra-field",
    `gridra-field--${orientation}`,
    error ? "gridra-field--invalid" : null,
    resolvedDisabled ? "gridra-field--disabled" : null,
    resolvedRequired ? "gridra-field--required" : null,
    className,
  );

  return (
    <div className={fieldClassName} {...props}>
      <Label className="gridra-field__label" {...labelProps}>
        {label}
        {resolvedRequired ? (
          <span className="gridra-field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>
      {linkedControl}
      {hint && !error ? (
        <div className="gridra-field__hint" {...hintProps}>
          {hint}
        </div>
      ) : null}
      {error ? (
        <ErrorMessage
          className="gridra-field__error"
          {...errorProps}
        >
          {error}
        </ErrorMessage>
      ) : null}
    </div>
  );
}
