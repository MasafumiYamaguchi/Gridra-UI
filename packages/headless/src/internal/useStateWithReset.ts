/* 別の値が変わった時に初期値へ戻すstate。 */
import { useCallback, useState, type Dispatch, type SetStateAction } from "react";

/**
 * `resetKey` が変わったrenderで、stateを `initialValue` に戻す。
 * effectで戻すと古い値のまま一度描画されるため、render中に更新して描画前にそろえる。
 */
export function useStateWithReset<TValue>(
  initialValue: TValue,
  resetKey: unknown,
): [TValue, Dispatch<SetStateAction<TValue>>] {
  const [stored, setStored] = useState({ value: initialValue, resetKey });
  let current = stored;
  if (!Object.is(stored.resetKey, resetKey)) {
    current = { value: initialValue, resetKey };
    setStored(current);
  }

  const setValue = useCallback((action: SetStateAction<TValue>) => {
    setStored((previous) => {
      const value =
        typeof action === "function"
          ? (action as (value: TValue) => TValue)(previous.value)
          : action;

      return Object.is(previous.value, value) ? previous : { ...previous, value };
    });
  }, []);

  return [current.value, setValue];
}
