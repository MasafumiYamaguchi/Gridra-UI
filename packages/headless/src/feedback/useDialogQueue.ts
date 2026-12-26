import {
  createContext,
  useCallback,
  useContext,
  useId,
  useInsertionEffect,
  useRef,
  type ReactNode,
} from "react";
import { getModalsFromFront } from "../internal/useOverlayLayer.js";
import { useSyncState } from "../internal/useSyncState.js";

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** 削除のように取り消せない操作。最初のフォーカスを取り消しのボタンに置く。 */
  destructive?: boolean;
  /** 順番を待たずに、表示中の確認の手前へ出す。 */
  immediate?: boolean;
}

export interface DialogsContextValue {
  /** 確認を表示し、選ばれるまで待つ。閉じた場合と、表示できなくなった場合は `false` を返す。 */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

export interface QueuedDialog {
  /** 表示するdialog要素の `id` にも使う。`useDialog` の `id` へ渡す。 */
  id: string;
  options: Omit<ConfirmOptions, "immediate">;
}

interface PendingDialog extends QueuedDialog {
  /** 呼び出した時に最前面にあった、確認以外のmodal。 */
  host: HTMLElement | null;
  resolve: (confirmed: boolean) => void;
}

const NO_DIALOGS: QueuedDialog[] = [];

export const DialogsContext = createContext<DialogsContextValue | null>(null);

export function useDialogs(): DialogsContextValue {
  const context = useContext(DialogsContext);
  if (!context) {
    throw new Error("useDialogs must be used within a <CueProvider>");
  }

  return context;
}

/** 確認ダイアログの順番と、結果の受け渡しを管理する。 */
export function useDialogQueue() {
  const baseId = useId();
  const countRef = useRef(0);
  const [currentDialogs, shown] = useSyncState(NO_DIALOGS);
  const activeRef = useRef<PendingDialog[]>([]);
  const waitingRef = useRef<PendingDialog[]>([]);
  const disposedRef = useRef(false);

  /** 確認以外のmodalのうち、最前面にあるもの。閉じた直後の確認も、しばらく一覧に残るため除く。 */
  const getHost = useCallback(
    () =>
      getModalsFromFront().find(({ id }) => !id.startsWith(`${baseId}-`)) ??
      null,
    [baseId],
  );

  /**
   * hostから呼んだ確認が、表示中の確認を待つかどうか。
   * 表示中の確認より後に開いたDialogから呼ばれた場合に待たせると、そのDialogの裏で止まってしまう。
   */
  const mustWait = useCallback((host: HTMLElement | null) => {
    const modals = getModalsFromFront();
    const hostIndex = host ? modals.indexOf(host) : -1;

    return activeRef.current.some((active) => {
      // hostがないか、もう閉じていれば、どの確認もページより手前にある。
      if (hostIndex === -1) {
        return true;
      }

      const index = modals.findIndex(({ id }) => id === active.id);

      // まだ描画されていない確認は、同じDialogの上に出るものだけを待つ。
      return index === -1 ? active.host === host : index < hostIndex;
    });
  }, []);

  const confirm = useCallback(
    ({ immediate = false, ...options }: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        if (disposedRef.current) {
          resolve(false);

          return;
        }

        countRef.current += 1;
        const host = getHost();
        const dialog = {
          id: `${baseId}-${countRef.current}`,
          host,
          options,
          resolve,
        };

        if (immediate || !mustWait(host)) {
          activeRef.current = [...activeRef.current, dialog];
          shown.set(activeRef.current);
        } else {
          waitingRef.current = [...waitingRef.current, dialog];
        }
      }),
    [baseId, getHost, mustWait, shown],
  );

  /** 選ばれた結果を呼び出し元へ返し、次の確認へ進む。 */
  const settle = useCallback(
    (id: string, confirmed: boolean) => {
      const dialog = activeRef.current.find((active) => active.id === id);
      activeRef.current = activeRef.current.filter((active) => active !== dialog);

      const waiting: PendingDialog[] = [];
      for (const next of waitingRef.current) {
        if (mustWait(next.host)) {
          waiting.push(next);
        } else {
          activeRef.current = [...activeRef.current, { ...next, host: getHost() }];
        }
      }
      waitingRef.current = waiting;
      shown.set(activeRef.current);
      dialog?.resolve(confirmed);
    },
    [getHost, mustWait, shown],
  );

  // useEffectの後始末は、StrictModeの確認や一時的な非表示でも実行される。
  // 本当に消える時だけ答えを返すため、その時にしか実行されないinsertion effectを使う。
  useInsertionEffect(() => {
    disposedRef.current = false;

    return () => {
      // Providerが消えると答えられなくなるため、呼び出し元を待たせたままにしない。
      disposedRef.current = true;
      const pending = [...activeRef.current, ...waitingRef.current];
      activeRef.current = [];
      waitingRef.current = [];
      for (const dialog of pending) dialog.resolve(false);
    };
  }, []);

  return { currentDialogs, confirm, settle };
}
