import {
  useNativeChoiceControl,
  type NativeChoiceControlOptions,
} from "../internal/useNativeChoiceControl.js";
import type { UseNativeChoiceControlResult } from "../internal/useNativeChoiceControl.js";

export type UseRadioOptions = NativeChoiceControlOptions;

/** ネイティブradioと説明を結び付け、入力属性を解決する。 */
export function useRadio(options: UseRadioOptions = {}): UseNativeChoiceControlResult<"radio"> {
  return useNativeChoiceControl("radio", options);
}
