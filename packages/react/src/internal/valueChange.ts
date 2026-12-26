/* イベントを受け取るonChangeと、値だけを受け取る通知を合成するヘルパー。 */
import { composeHandlers } from "@gridra-ui/headless";
import type { ChangeEvent, ChangeEventHandler } from "react";

/**
 * onChangeの後に、値だけを通知する処理を加える。
 * 通知先がなければonChangeをそのまま返し、valueだけを渡した時のReactの警告を消さない。
 */
export function withValueChange<TElement extends HTMLElement, TValue>(
  onChange: ChangeEventHandler<TElement> | undefined,
  onValueChange: ((next: TValue) => void) | undefined,
  getValue: (element: TElement) => TValue,
): ChangeEventHandler<TElement> | undefined {
  if (!onValueChange) return onChange;

  return composeHandlers<ChangeEvent<TElement>>(onChange, (event) => {
    // checkboxのonClickで取り消された変更は、実際の状態に反映されない。
    if (!event.nativeEvent.defaultPrevented) onValueChange(getValue(event.currentTarget));
  });
}
