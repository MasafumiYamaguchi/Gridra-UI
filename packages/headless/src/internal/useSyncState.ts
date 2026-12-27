/* すぐに画面へ反映する必要があるstate。 */
import { useState, useSyncExternalStore } from "react";

export interface SyncState<TValue> {
  get: () => TValue;
  set: (value: TValue) => void;
}

/**
 * 更新を必ずすぐに描画するstate。`get` は、描画を待たずに最新の値を返す。
 *
 * useStateの更新は、フォームのactionやstartTransitionの中では、その処理が終わるまで描画されない。
 * 処理の中で確認の答えを待つと、確認が表示されず、処理も終わらなくなる。
 */
export function useSyncState<TValue>(
  initialValue: TValue,
): [TValue, SyncState<TValue>] {
  const [store] = useState(() => {
    let current = initialValue;
    const listeners = new Set<() => void>();

    return {
      get: () => current,
      set: (value: TValue) => {
        if (Object.is(current, value)) {
          return;
        }

        current = value;
        for (const listener of [...listeners]) listener();
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener);

        return () => {
          listeners.delete(listener);
        };
      },
      getInitial: () => initialValue,
    };
  });
  const value = useSyncExternalStore(store.subscribe, store.get, store.getInitial);

  return [value, store];
}
