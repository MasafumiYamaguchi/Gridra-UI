/* 予約をやり直せて、unmount時に必ず解除されるタイマー。 */
import { useCallback, useEffect, useMemo, useRef } from "react";

export interface Timer {
  /** 予約済みの処理があれば取り消してから、新しく予約する。 */
  start: (callback: () => void, delay: number) => void;
  clear: () => void;
  isPending: () => boolean;
}

export function useTimer(): Timer {
  const idRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (idRef.current !== null) {
      clearTimeout(idRef.current);
      idRef.current = null;
    }
  }, []);

  const start = useCallback(
    (callback: () => void, delay: number) => {
      clear();
      idRef.current = setTimeout(() => {
        idRef.current = null;
        callback();
      }, Math.max(0, delay));
    },
    [clear],
  );

  const isPending = useCallback(() => idRef.current !== null, []);

  useEffect(() => clear, [clear]);

  return useMemo(() => ({ start, clear, isPending }), [start, clear, isPending]);
}
