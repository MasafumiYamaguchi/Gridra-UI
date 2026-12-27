import type { Tone } from "@gridra-ui/core";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { composeHandlers } from "../internal/composeHandlers.js";
import type { MergedRef, MergeProps } from "../internal/getterProps.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { getToneRole } from "../internal/toneRole.js";
import { setReturnTarget } from "../internal/focus.js";
import { useAnnouncer } from "../internal/useAnnouncer.js";
import { useFrontRegion } from "../internal/useOverlayLayer.js";
import { useSyncState } from "../internal/useSyncState.js";
import { useTimer } from "../internal/useTimer.js";

export interface ToastOptions {
  /** 表示する時間 (ms)。`Infinity` なら、閉じるまで残す。 */
  duration?: number;
  tone?: Tone;
  className?: string;
  /** 順番を待たずに表示する。表示中の通知は、この通知の後でもう一度最初から表示する。 */
  immediate?: boolean;
}

export interface ToastContextValue {
  show: (message: ReactNode, options?: ToastOptions) => void;
}

export interface QueuedToast {
  id: string;
  message: ReactNode;
  // キューへ入れる時点で既定値を補い、表示処理では未定義を扱わない。
  options: Required<Omit<ToastOptions, "immediate">>;
}

const DEFAULT_DURATION = 5000;

// setTimeoutはこれより長い時間を扱えず、すぐに実行してしまう。
const MAX_TIMEOUT = 2 ** 31 - 1;

// 本文と読み上げ用の文が画面の情報に並ぶ時間を短くするため、伝え終えたら消す。
const ANNOUNCE_DELAY = 100;
const ANNOUNCE_CLEAR_DELAY = 1000;

let nextId = 0;

interface ToastState {
  toast: QueuedToast | null;
  exiting: boolean;
  paused: boolean;
}

const EMPTY_STATE: ToastState = { toast: null, exiting: false, paused: false };

const isHidden = (element: Element) => {
  const { display, visibility } = getComputedStyle(element);
  return display === "none" || visibility === "hidden";
};

/** 読み上げる文を取り出す。画面に出ていない部分は除き、段落どうしがつながらないよう間を空ける。 */
function getAnnouncement(element: Element): string {
  const parts: string[] = [];
  const visit = (node: Node) => {
    if (node instanceof Element) {
      if (node !== element && (node.getAttribute("aria-hidden") === "true" || isHidden(node))) return;
      const label = node.getAttribute("aria-label") ?? node.getAttribute("alt");
      if (label !== null && node !== element) {
        parts.push(label);
        return;
      }
      node.childNodes.forEach(visit);
    } else if (node.nodeType === Node.TEXT_NODE) {
      parts.push(node.textContent ?? "");
    }
  };
  visit(element);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

// Provider配下の任意の子孫から、Toast表示関数だけを参照できるようにする。
// 値を供給する Provider (react の CueProvider や独自 Provider) は別パッケージに
// 置かれるため、useToast と対になるこの Context も公開する。
export const ToastContext = createContext<ToastContextValue | null>(
  null,
);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  // Provider外での利用を早期に検出し、表示されないまま進む状態を防ぐ。
  if (!context) {
    throw new Error("useToast must be used within a <CueProvider>");
  }

  return context;
}

/** 表示キューとタイマーを管理する。終了遷移の時間は描画側が指定する。 */
export function useToastQueue({
  exitDuration = 0,
}: { exitDuration?: number } = {}) {
  const [{ toast: currentToast, exiting, paused }, state] =
    useSyncState(EMPTY_STATE);
  const displayTimer = useTimer();
  const exitTimer = useTimer();
  const announceTimer = useTimer();
  const announce = useAnnouncer("body", "live");
  // 待機キューは再描画の対象ではないためrefで保持する。
  const queueRef = useRef<QueuedToast[]>([]);
  const remainingRef = useRef(0);
  const toastRef = useRef<HTMLElement | null>(null);
  const messageRef = useRef<HTMLElement | null>(null);
  // マウスとフォーカスの片方だけが離れても、もう片方が残っていれば止めたままにする。
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const present = useCallback(
    (toast: QueuedToast | null) => {
      // 前の通知のために予約した時間で、新しい通知を消さない。
      displayTimer.clear();
      exitTimer.clear();
      // 前の通知の要素は消えるため、離れたことを知らせるイベントを待たずに戻す。
      hoveredRef.current = false;
      remainingRef.current = toast?.options.duration ?? 0;
      state.set(toast ? { ...EMPTY_STATE, toast } : EMPTY_STATE);
    },
    [displayTimer, exitTimer, state],
  );

  const showNextToast = useCallback(() => {
    // 先頭を次の表示対象にし、残りだけを待機キューへ戻す。
    const [next, ...rest] = queueRef.current;
    queueRef.current = rest;
    present(next ?? null);
  }, [present]);

  const dismiss = useCallback(() => {
    // 終了遷移中に呼ばれた場合は、遷移をやり直さずにそのまま進める。
    const current = state.get();
    if (current.toast && !current.exiting) {
      displayTimer.clear();
      state.set({ ...current, exiting: true });
      // 終了アニメーションが終わってから、次のToastへ進む。
      exitTimer.start(showNextToast, exitDuration);
    }
  }, [displayTimer, exitTimer, exitDuration, showNextToast, state]);

  useEffect(() => {
    if (!currentToast || paused || exiting || remainingRef.current > MAX_TIMEOUT) {
      return;
    }

    const startedAt = performance.now();
    displayTimer.start(dismiss, remainingRef.current);

    return () => {
      displayTimer.clear();
      // 別の通知へ進んだ後に、その残り時間を減らさない。
      if (state.get().toast === currentToast) {
        remainingRef.current -= performance.now() - startedAt;
      }
    };
  }, [currentToast, paused, exiting, dismiss, displayTimer, state]);

  useEffect(() => {
    // Activityなどで一時的に隠れると予約が取り消されるため、戻った時に続きから進める。
    if (exiting && !exitTimer.isPending()) {
      exitTimer.start(showNextToast, exitDuration);
    }
  }, [exiting, exitDuration, exitTimer, showNextToast]);

  // フォーカスを持ったまま通知が消えたら、通知へ移る前の場所へ戻す。
  const toastId = currentToast?.id;
  useEffect(() => {
    if (!toastId) {
      return;
    }

    const element = toastRef.current;

    return () => {
      const previous = previousFocusRef.current;
      previousFocusRef.current = null;
      // 通知の中から開いた確認が残っている場合は、確認が閉じた時に使う。
      if (element && previous) {
        setReturnTarget(element, previous);
      }
      if (!focusedRef.current) {
        return;
      }

      focusedRef.current = false;
      const active = document.activeElement;
      if (active === null || active === document.body) {
        previous?.focus();
      }
    };
  }, [toastId]);

  // role="status"は、文と一緒に現れると読み上げられないことがある。
  // 先に置いてある領域へ文を入れて伝える。role="alert"は現れた時に読み上げられる。
  useEffect(() => {
    const element = messageRef.current;
    if (!toastId || !element) {
      return;
    }

    let announced = "";
    const schedule = () => {
      announceTimer.start(() => {
        const text = getAnnouncement(element);
        if (text !== announced) {
          announced = text;
          announce(text);
        }
        announceTimer.start(() => announce(""), ANNOUNCE_CLEAR_DELAY);
      }, ANNOUNCE_DELAY);
    };
    schedule();
    // 表示中に本文が変わった時も伝える。
    const observer = new MutationObserver(schedule);
    observer.observe(element, { characterData: true, childList: true, subtree: true });

    return () => {
      observer.disconnect();
      announceTimer.clear();
      announce("");
    };
  }, [toastId, announce, announceTimer]);

  useFrontRegion(toastRef, currentToast !== null);

  const show = useCallback(
    (message: ReactNode, options?: ToastOptions) => {
      const toast: QueuedToast = {
        id: String(++nextId),
        message,
        options: {
          duration: options?.duration ?? DEFAULT_DURATION,
          tone: options?.tone ?? "neutral",
          className: options?.className ?? "",
        },
      };
      const { toast: current, exiting: currentExiting } = state.get();

      // 表示中でなければ即時表示し、表示中ならFIFOキューの末尾へ追加する。
      if (current === null) {
        present(toast);
      } else if (options?.immediate) {
        // 消えかけの通知は読み終わったものとして、もう一度は出さない。
        if (!currentExiting) {
          queueRef.current = [current, ...queueRef.current];
        }
        present(toast);
      } else {
        queueRef.current = [...queueRef.current, toast];
      }
    },
    [present, state],
  );

  const updatePaused = () => {
    const next = hoveredRef.current || focusedRef.current;
    if (state.get().paused !== next) {
      state.set({ ...state.get(), paused: next });
    }
  };

  /** 通知の枠に付ける。マウスを載せるかフォーカスしている間は、表示時間を進めない。 */
  const getToastProps = (
    props: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLElement>, {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
    onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
    onFocus: (event: FocusEvent<HTMLElement>) => void;
    onBlur: (event: FocusEvent<HTMLElement>) => void;
    ref: MergedRef<HTMLElement>;
  }> => ({
    ...props,
    onPointerEnter: composeHandlers(props.onPointerEnter, () => {
      hoveredRef.current = true;
      updatePaused();
    }),
    onPointerLeave: composeHandlers(props.onPointerLeave, () => {
      hoveredRef.current = false;
      updatePaused();
    }),
    onFocus: composeHandlers(props.onFocus, (event: FocusEvent<HTMLElement>) => {
      // 通知の中で移っただけなら、戻る場所を変えない。
      if (!focusedRef.current) {
        previousFocusRef.current =
          event.relatedTarget instanceof HTMLElement
            ? event.relatedTarget
            : null;
      }
      focusedRef.current = true;
      updatePaused();
    }),
    onBlur: composeHandlers(props.onBlur, (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.contains(event.relatedTarget)) {
        return;
      }

      // ほかのアプリやタブへ切り替えただけなら、戻った時も通知の中にフォーカスがある。
      if (document.activeElement === event.target) {
        return;
      }

      focusedRef.current = false;
      updatePaused();
    }),
    ref: mergeRefs(props.ref, (element: HTMLElement | null) => {
      toastRef.current = element;
    }),
  });

  /** 読み上げる本文に付ける。閉じるボタンの名前まで読まれないよう、枠とは分ける。 */
  const getMessageProps = (
    props: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLElement>, {
    role: NonNullable<HTMLAttributes<HTMLElement>["role"]>;
    "aria-live": HTMLAttributes<HTMLElement>["aria-live"];
    ref: MergedRef<HTMLElement>;
  }> => {
    const role = props.role ?? getToneRole(currentToast?.options.tone ?? "neutral");
    // 利用側がaria-liveを指定した時は、読み上げを任せる。
    const announced = role === "status" && props["aria-live"] === undefined;
    return {
      ...props,
      role,
      // statusは別の領域で伝えるため、二重に読み上げないようにする。
      "aria-live": announced ? "off" : props["aria-live"],
      ref: mergeRefs(props.ref, (element: HTMLElement | null) => {
        messageRef.current = announced ? element : null;
      }),
    };
  };

  const getCloseProps = (
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ): MergeProps<ButtonHTMLAttributes<HTMLButtonElement>, {
    type: "button";
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  }> => ({
    ...props,
    type: "button" as const,
    onClick: composeHandlers(props.onClick, dismiss),
  });

  return {
    currentToast,
    exiting,
    show,
    dismiss,
    getToastProps,
    getMessageProps,
    getCloseProps,
  };
}
