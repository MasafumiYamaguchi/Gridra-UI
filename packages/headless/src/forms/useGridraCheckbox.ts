import {
  useNativeChoiceControl,
  type NativeChoiceControlOptions,
} from "../internal/useNativeChoiceControl.js";
import type { UseNativeChoiceControlResult } from "../internal/useNativeChoiceControl.js";

export type UseGridraCheckboxOptions = NativeChoiceControlOptions;

/** ネイティブcheckboxと説明を結び付け、入力属性を解決する。 */
export function useGridraCheckbox(options: UseGridraCheckboxOptions = {}): UseNativeChoiceControlResult<"checkbox"> {
  return useNativeChoiceControl("checkbox", options);
}
