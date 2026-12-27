import { FieldContext, useFieldControls } from "@gridra-ui/headless/internal";
import { isValidElement, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { ErrorMessage } from "../ErrorMessage/index.js";
import { Label } from "../Label/index.js";

export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * 入力欄。GRIDRAの入力欄が1つなら、ラベル・説明・エラー・状態を自動で結び付ける。
   * 2つ以上ある時は、`id` が `htmlFor` と同じ1つだけを結び付ける。
   */
  children?: ReactNode;
  /** 入力欄の補足。エラーがある間はエラーだけを表示する。 */
  description?: ReactNode;
  disabled?: boolean;
  error?: ReactNode;
  /** GRIDRA以外の入力欄を使う時や、入力欄が2つ以上ある時に、結び付ける入力欄の `id` を指定する。 */
  htmlFor?: string;
  label: ReactNode;
  orientation?: "vertical" | "horizontal";
  required?: boolean;
}

type InitialControl = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "disabled" | "required" | "aria-required"
>;

export function Field({
  children,
  className,
  description,
  disabled = false,
  error,
  htmlFor,
  label,
  orientation = "vertical",
  required = false,
  ...props
}: FieldProps) {
  const { field, context } = useFieldControls({
    htmlFor,
    hasDescription: Boolean(description),
    hasError: Boolean(error),
    disabled,
    required,
    // 入力欄を直接置いた時は、サーバーのHTMLでも入力欄のidや必須の印に合わせる。
    initialControl:
      isValidElement<InitialControl>(children) && typeof children.type !== "string"
        ? children.props
        : undefined,
  });
  const fieldClassName = cx(
    "gridra-field",
    `gridra-field--${orientation}`,
    error ? "gridra-field--invalid" : null,
    field.disabled ? "gridra-field--disabled" : null,
    field.required ? "gridra-field--required" : null,
    className,
  );

  return (
    <div className={fieldClassName} {...props}>
      <Label className="gridra-field__label" {...field.labelProps}>
        {label}
        {field.required ? (
          <span className="gridra-field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>
      <FieldContext.Provider value={context}>{children}</FieldContext.Provider>
      {description && !error ? (
        <div className="gridra-field__hint" {...field.descriptionProps}>
          {description}
        </div>
      ) : null}
      {error ? (
        <ErrorMessage className="gridra-field__error" {...field.errorProps}>
          {error}
        </ErrorMessage>
      ) : null}
    </div>
  );
}
