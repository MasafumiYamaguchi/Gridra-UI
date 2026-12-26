import {
  DialogsContext,
  useDialog,
  type DialogsContextValue,
  type QueuedDialog,
} from "@gridra-ui/headless";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { useLabels } from "../../internal/labels.js";
import { usePortalTheme } from "../../internal/portalTheme.js";
import { getPortalTarget } from "../../internal/theme.js";
import type { ThemeName } from "../../theme.js";
import { Button } from "../Button/index.js";

interface ConfirmDialogProps {
  confirm: DialogsContextValue["confirm"];
  dialog: QueuedDialog;
  onSettle: (id: string, confirmed: boolean) => void;
  theme?: ThemeName;
}

/** ダブルクリックやEnterの押し続けで、読む前の確認に答えてしまわないようにする。 */
function ignoreRepeatedClick(event: MouseEvent) {
  if (event.detail > 1) event.preventDefault();
}

function ignoreRepeatedKey(event: KeyboardEvent) {
  if (event.repeat && event.key === "Enter") event.preventDefault();
}

/** `confirm()` で呼ばれた確認。見た目はDialogと同じclassでそろえる。 */
export function ConfirmDialog({
  confirm,
  dialog: { id, options },
  onSettle,
  theme,
}: ConfirmDialogProps) {
  const text = useLabels().cue;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const {
    portalMounted,
    titleId,
    descriptionId,
    getBackdropProps,
    getContentProps,
    getCloseProps,
  } = useDialog({
    id,
    open: true,
    onOpenChange: () => onSettle(id, false),
    // 答えを求める確認なので、外側を誤って押しただけでは閉じない。
    closeOnOutsidePress: false,
    hasDescription: Boolean(options.description),
    initialFocusRef: options.destructive ? cancelRef : confirmRef,
  });
  const portalTheme = usePortalTheme(undefined, theme, portalMounted);
  const portalTarget = getPortalTarget();
  // 本文に置いた部品から呼んだ確認は、この確認が閉じるのを待たせない。
  const dialogs = useMemo<DialogsContextValue>(
    () => ({ confirm: (next) => confirm({ ...next, immediate: true }) }),
    [confirm],
  );

  // 長い本文を、キーボードでもスクロールできるようにする。
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) {
      return;
    }

    const update = () => setScrollable(body.scrollHeight > body.clientHeight);
    update();
    window.addEventListener("resize", update);

    return () => window.removeEventListener("resize", update);
  }, [portalMounted, options]);

  if (!portalMounted || !portalTarget) {
    return null;
  }

  return createPortal(
    <DialogsContext.Provider value={dialogs}>
      <div
        {...getBackdropProps({
          className: cx(
            "gridra-portal-root",
            portalTheme.className,
            "gridra-dialog__backdrop",
          ),
          style: portalTheme.style,
          // 閉じないので、ボタンに置いたフォーカスも外さない。
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) event.preventDefault();
          },
        })}
      >
        <div
          {...getContentProps({
            onKeyDown: ignoreRepeatedKey,
            role: "alertdialog",
          })}
          className="gridra-dialog gridra-dialog--sm gridra-dialog--confirm"
        >
          <div
            className="gridra-dialog__body"
            ref={bodyRef}
            tabIndex={scrollable ? 0 : undefined}
          >
            <h2 className="gridra-dialog__title" id={titleId}>
              {options.title}
            </h2>
            {options.description ? (
              <div className="gridra-dialog__description" id={descriptionId}>
                {options.description}
              </div>
            ) : null}
          </div>
          <footer className="gridra-dialog__actions">
            <Button
              {...getCloseProps({ onClick: ignoreRepeatedClick })}
              ref={cancelRef}
            >
              {options.cancelLabel ?? text.cancel}
            </Button>
            <Button
              className={
                options.destructive ? "gridra-dialog__confirm--destructive" : undefined
              }
              onClick={(event) => {
                ignoreRepeatedClick(event);
                if (!event.defaultPrevented) onSettle(id, true);
              }}
              ref={confirmRef}
              variant="primary"
            >
              {options.confirmLabel ?? text.confirm}
            </Button>
          </footer>
        </div>
      </div>
    </DialogsContext.Provider>,
    portalTarget,
  );
}
