import { useGridraField } from "@gridra-ui/headless";
import {
  cloneElement,
  type AriaAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx } from "../../internal/classNames.js";
import { GridraCheckbox } from "../GridraCheckbox/index.js";
import { GridraErrorMessage } from "../GridraErrorMessage/index.js";
import { GridraInput } from "../GridraInput/index.js";
import { GridraLabel } from "../GridraLabel/index.js";
import { GridraRadio } from "../GridraRadio/index.js";
import { GridraSelect } from "../GridraSelect/index.js";
import { GridraSwitch } from "../GridraSwitch/index.js";
import { GridraTextarea } from "../GridraTextarea/index.js";

export interface GridraFieldProps extends HTMLAttributes<HTMLDivElement> {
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
  GridraInput,
  GridraTextarea,
  GridraSelect,
  GridraCheckbox,
  GridraRadio,
  GridraSwitch,
]);

export function GridraField({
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
}: GridraFieldProps) {
  const {
    resolvedDisabled,
    resolvedRequired,
    controlBindings,
    labelProps,
    hintProps,
    errorProps,
  } = useGridraField({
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
      control?.type === GridraSwitch || control?.type === "button",
    supportsInvalid: invalidControls.has(control?.type),
    hasControlDescription: Boolean(
      control &&
      (control.type === GridraCheckbox || control.type === GridraRadio) &&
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
      <GridraLabel className="gridra-field__label" {...labelProps}>
        {label}
        {resolvedRequired ? (
          <span className="gridra-field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </GridraLabel>
      {linkedControl}
      {hint && !error ? (
        <div className="gridra-field__hint" {...hintProps}>
          {hint}
        </div>
      ) : null}
      {error ? (
        <GridraErrorMessage
          className="gridra-field__error"
          {...errorProps}
        >
          {error}
        </GridraErrorMessage>
      ) : null}
    </div>
  );
}
