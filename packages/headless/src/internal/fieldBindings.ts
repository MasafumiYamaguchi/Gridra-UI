/* Fieldの状態と入力欄に書かれた値から、入力欄へ渡す属性を決める処理。 */
import type { UseFieldOptions } from "../forms/useField.js";

export interface FieldControlBindingsOptions extends Pick<
  UseFieldOptions,
  | "controlProps"
  | "disabled"
  | "required"
  | "hasError"
  | "usesAriaRequired"
  | "supportsInvalid"
  | "hasControlDescription"
> {
  controlId: string | undefined;
  /** 表示している error か説明の id。 */
  messageId: string | undefined;
}

// コントロールに書かれた値を優先して、必須・無効・エラーの状態を決める。
export function resolveControlState({
  controlProps,
  disabled = false,
  required = false,
  hasError = false,
}: Pick<UseFieldOptions, "controlProps" | "disabled" | "required" | "hasError">) {
  const ariaRequired = controlProps?.["aria-required"];

  return {
    disabled: controlProps?.disabled ?? disabled,
    required:
      controlProps?.required ??
      (ariaRequired === undefined
        ? required
        : ariaRequired === true || ariaRequired === "true"),
    invalid: controlProps?.invalid ?? hasError,
  };
}

/** 説明とエラーのidを決める。messageIdは、表示している方のid。 */
export function getFieldMessageIds(
  controlId: string | undefined,
  { hasDescription, hasError }: { hasDescription: boolean; hasError: boolean },
) {
  // checkboxなどが自分の説明に使う `${controlId}-description` と重ならない名前にする。
  const descriptionId =
    controlId === undefined ? undefined : `${controlId}-field-description`;
  const errorId = controlId === undefined ? undefined : `${controlId}-error`;
  // error と説明は同時に参照させず、error を優先する。
  let messageId: string | undefined;
  if (hasError) {
    messageId = errorId;
  } else if (hasDescription) {
    messageId = descriptionId;
  }

  return { descriptionId, errorId, messageId };
}

/** コントロールへ渡す属性を組み立てる。 */
export function getFieldControlBindings({
  controlProps,
  controlId,
  messageId,
  usesAriaRequired = false,
  supportsInvalid = false,
  hasControlDescription = false,
  ...state
}: FieldControlBindingsOptions) {
  const { disabled, required, invalid } = resolveControlState({ controlProps, ...state });
  // 明示値・コントロールの説明・error/説明の順に並べ、空白区切りの複数 id も個別に分解する。
  const descriptionIds = [
    controlProps?.["aria-describedby"],
    hasControlDescription ? controlId + "-description" : undefined,
    messageId,
  ]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean);

  return {
    id: controlId,
    disabled,
    ...(usesAriaRequired ? { "aria-required": required } : { required }),
    ...(supportsInvalid ? { invalid } : {}),
    "aria-invalid": controlProps?.["aria-invalid"] ?? (invalid ? true : undefined),
    "aria-describedby": descriptionIds.length
      ? [...new Set(descriptionIds)].join(" ")
      : undefined,
  };
}
