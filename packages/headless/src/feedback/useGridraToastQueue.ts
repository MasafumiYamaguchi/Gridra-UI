import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTimer } from "../internal/useTimer.js";

export interface GridraToastOptions {
  duration?: number;
  id?: string;
  role?: string;
  className?: string;
}

export interface GridraToastContextValue {
  show: (message: ReactNode, options?: GridraToastOptions) => void;
}

export interface QueuedToast {
  message: ReactNode;
  // キューへ入れる時点で既定値を補い、表示処理では未定義を扱わない。
  options: Required<GridraToastOptions>;
}

const DEFAULT_DURATION = 3000;

const DEFAULT_ROLE = "status";

let nextId = 0;

// Provider配下の任意の子孫から、Toast表示関数だけを参照できるようにする。
// 値を供給する Provider (react の GridraToastProvider や独自 Provider) は別パッケージに
// 置かれるため、useToast と対になるこの Context も公開する。
export const GridraToastContext = createContext<GridraToastContextValue | null>(
  null,
);

export function useToast(): GridraToastContextValue {
  const context = useContext(GridraToastContext);
  // Provider外での利用を早期に検出し、表示されないまま進む状態を防ぐ。
  if (!context) {
    throw new Error("useToast must be used within a <GridraToastProvider>");
  }

  return context;
}

/** 表示キューとタイマーを管理する。終了遷移の時間は描画側が指定する。 */
export function useGridraToastQueue({
  exitDuration = 0,
}: { exitDuration?: number } = {}) {
  const [currentToast, setCurrentToast] = useState<QueuedToast | null>(null);
  const [exiting, setExiting] = useState(false);
  const displayTimer = useTimer();
  const exitTimer = useTimer();
  // 待機キューは再描画の対象ではないためrefで保持する。
  const queueRef = useRef<QueuedToast[]>([]);
  // show内から最新の表示有無を同期的に判定するため、stateと同じ値をrefにも持つ。
  const currentRef = useRef<QueuedToast | null>(null);

  const showNextToast = useCallback(() => {
    // 先頭を次の表示対象にし、残りだけを待機キューへ戻す。
    const [next, ...rest] = queueRef.current;
    queueRef.current = rest;

    setExiting(false);
    currentRef.current = next ?? null;
    setCurrentToast(next ?? null);
  }, []);

  const beginExit = useCallback(() => {
    // 表示タイマーを止め、終了アニメーション完了後に次のToastへ進む。
    displayTimer.clear();
    setExiting(true);
    exitTimer.start(showNextToast, exitDuration);
  }, [displayTimer, exitTimer, showNextToast, exitDuration]);

  useEffect(() => {
    if (!currentToast) {
      return;
    }

    displayTimer.start(beginExit, currentToast.options.duration);

    return displayTimer.clear;
  }, [currentToast, beginExit, displayTimer]);

  const show = useCallback(
    (message: ReactNode, options?: GridraToastOptions) => {
      // id未指定時は、キュー内でも一意になる連番を割り当てる。
      const id = options?.id ?? String(++nextId);
      const toast: QueuedToast = {
        message,
        options: {
          duration: options?.duration ?? DEFAULT_DURATION,
          id,
          role: options?.role ?? DEFAULT_ROLE,
          className: options?.className ?? "",
        },
      };

      // 表示中でなければ即時表示し、表示中ならFIFOキューの末尾へ追加する。
      if (currentRef.current === null) {
        currentRef.current = toast;
        setCurrentToast(toast);
      } else {
        queueRef.current = [...queueRef.current, toast];
      }
    },
    [],
  );

  const dismiss = useCallback(() => {
    // 表示中のToastがなければ何もしない。終了遷移中に呼ばれた場合は、遷移を最初からやり直す。
    if (currentRef.current === null) {
      return;
    }

    beginExit();
  }, [beginExit]);

  return { currentToast, exiting, show, dismiss };
}
