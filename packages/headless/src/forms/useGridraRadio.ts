import {
  useNativeChoiceControl,
  type NativeChoiceControlOptions,
} from "../internal/useNativeChoiceControl.js";
import type { UseNativeChoiceControlResult } from "../internal/useNativeChoiceControl.js";

export type UseGridraRadioOptions = NativeChoiceControlOptions;

/** ネイティブradioと説明を結び付け、入力属性を解決する。 */
export function useGridraRadio(options: UseGridraRadioOptions = {}): UseNativeChoiceControlResult<"radio"> {
  return useNativeChoiceControl("radio", options);
}
