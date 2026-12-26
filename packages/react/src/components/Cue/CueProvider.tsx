import {
  DialogsContext,
  ToastContext,
  useDialogQueue,
  useToastQueue,
} from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";
import type { ThemeName } from "../../theme.js";
import { createPortal } from "react-dom";
import { useId, useMemo, type ReactNode } from "react";
import { useLabels } from "../../internal/labels.js";
import { usePortalTheme } from "../../internal/portalTheme.js";
import { ConfirmDialog } from "./ConfirmDialog.js";

type ToastPosition = "top" | "bottom";

// packages/theme/src/base.css の .gridra-toast--exiting にある gridra-toast-out / gridra-toast-out-top の
// アニメーション時間 (150ms) と揃え、退出アニメーションの完了後に次の Toast へ進める。
const EXIT_ANIMATION_DURATION = 150;

export type {
  ConfirmOptions,
  DialogsContextValue,
  ToastOptions,
  ToastContextValue,
} from "@gridra-ui/headless";

export { useDialogs, useToast } from "@gridra-ui/headless";

export interface CueProviderProps {
  children: ReactNode;
  toastPosition?: ToastPosition;
  theme?: ThemeName;
}

export function CueProvider({
  children,
  toastPosition = "bottom",
  theme,
}: CueProviderProps) {
  const text = useLabels().cue;
  const messageId = useId();
  const {
    currentToast,
    exiting,
    show,
    getToastProps,
    getMessageProps,
    getCloseProps,
  } = useToastQueue({ exitDuration: EXIT_ANIMATION_DURATION });
  const { currentDialogs, confirm, settle } = useDialogQueue();
  // 通知や確認が出入りするたびに、呼び出す側の部品まで描画し直さない。
  const toast = useMemo(() => ({ show }), [show]);
  const dialogs = useMemo(() => ({ confirm }), [confirm]);
  const portalTheme = usePortalTheme(
    undefined,
    theme,
    currentToast !== null,
  );
  const viewportClassName = cx(
    "gridra-portal-root",
    "gridra-toast__portal",
    portalTheme.className,
    "gridra-toast__viewport",
    toastPosition === "top" && "gridra-toast__viewport--top",
  );

  return (
    <ToastContext.Provider value={toast}>
      <DialogsContext.Provider value={dialogs}>
        {children}
        {currentDialogs.map((dialog) => (
          <ConfirmDialog
            confirm={confirm}
            dialog={dialog}
            key={dialog.id}
            onSettle={settle}
            theme={theme}
          />
        ))}
        {/* アプリのレイアウトに影響させないため、表示中のToastだけをbody直下へPortalする。 */}
        {currentToast &&
          createPortal(
            <div className={viewportClassName} style={portalTheme.style}>
              <div
                {...getToastProps()}
                className={cx(
                  "gridra-toast",
                  `gridra-toast--${currentToast.options.tone}`,
                  exiting && "gridra-toast--exiting",
                  currentToast.options.className,
                )}
              >
                <div
                  {...getMessageProps({ id: messageId })}
                  className="gridra-toast__message"
                >
                  {currentToast.message}
                </div>
                <button
                  {...getCloseProps({
                    "aria-describedby": messageId,
                    "aria-label": text.closeToast,
                    className: "gridra-toast__close",
                  })}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            </div>,
            document.body,
            // 次の通知を別の要素にし、同じ場所にあるマウスにも改めて反応させる。
            currentToast.id,
          )}
      </DialogsContext.Provider>
    </ToastContext.Provider>
  );
}
