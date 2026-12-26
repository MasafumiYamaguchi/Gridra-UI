import {
  useNativeChoiceControl,
  type NativeChoiceControlOptions,
} from "../internal/useNativeChoiceControl.js";
import type { UseNativeChoiceControlResult } from "../internal/useNativeChoiceControl.js";

export type UseCheckboxOptions = NativeChoiceControlOptions;

/** ネイティブcheckboxと説明を結び付け、入力属性を解決する。 */
export function useCheckbox(options: UseCheckboxOptions = {}): UseNativeChoiceControlResult<"checkbox"> {
  return useNativeChoiceControl("checkbox", options);
}
