import { useId, type AriaAttributes } from "react";
import {
  getFieldControlBindings,
  getFieldMessageIds,
  resolveControlState,
} from "../internal/fieldBindings.js";

export interface FieldControlProps extends AriaAttributes {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export interface UseFieldOptions {
  /** コントロール自身に明示された props。ここにある値は Field 側の値より優先する。 */
  controlProps?: FieldControlProps;
  /** 関連付け対象のコントロールがあるか。false のときは id を生成せず htmlFor だけを使う。 */
  hasControl?: boolean;
  /** コントロールの id を外から指定する。controlProps.id があればそちらを優先する。 */
  htmlFor?: string;
  /** 補足の説明を表示するか。error と同時に指定した場合は error だけを関連付ける。 */
  hasDescription?: boolean;
  /** error を表示するか。true なら invalid 扱いにし、説明より優先して関連付ける。 */
  hasError?: boolean;
  /** コントロールへ渡す disabled の既定値。 */
  disabled?: boolean;
  /** コントロールへ渡す required の既定値。 */
  required?: boolean;
  /**
   * required 属性を持たないコントロール (switch の button 等) 向けに、
   * required の代わりに aria-required で必須を伝える。
   */
  usesAriaRequired?: boolean;
  /** コントロールが独自の `invalid` prop を受け取れるか。true なら解決済みの値を渡す。 */
  supportsInvalid?: boolean;
  /**
   * コントロール自身が `${controlId}-description` の説明要素を描画するか
   * (説明付きの checkbox / radio 等)。true なら aria-describedby に含める。
   */
  hasControlDescription?: boolean;
}

/**
 * ラベル・説明・エラーとコントロールの関連付けを解決する。
 *
 * - コントロールに明示された id / disabled / required / aria-required / invalid /
 *   aria-invalid は、Field 側の指定より優先する。
 * - 説明と error は同時に 1 つだけ関連付け、error があれば説明より優先する。
 * - aria-describedby は「コントロールに明示された値 → コントロール自身の説明 →
 *   error または説明」の順に連結し、重複する id は最初の 1 つだけ残す。
 */
export function useField({
  controlProps,
  hasControl = true,
  htmlFor,
  hasDescription = false,
  hasError = false,
  disabled = false,
  required = false,
  usesAriaRequired = false,
  supportsInvalid = false,
  hasControlDescription = false,
}: UseFieldOptions = {}) {
  const generatedId = useId();
  const controlId = hasControl
    ? (controlProps?.id ?? htmlFor ?? generatedId)
    : htmlFor;
  const { descriptionId, errorId, messageId } = getFieldMessageIds(controlId, {
    hasDescription,
    hasError,
  });
  const state = resolveControlState({ controlProps, disabled, required, hasError });

  return {
    controlId,
    descriptionId,
    errorId,
    messageId,
    ...state,
    controlBindings: getFieldControlBindings({
      controlProps,
      controlId,
      messageId,
      disabled,
      required,
      hasError,
      usesAriaRequired,
      supportsInvalid,
      hasControlDescription,
    }),
    labelProps: { htmlFor: controlId },
    descriptionProps: { id: descriptionId },
    errorProps: { id: errorId },
  };
}
