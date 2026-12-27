import {
  useId,
  useRef,
  type HTMLAttributes,
  type PointerEvent,
  type Ref,
  type RefObject,
  type ButtonHTMLAttributes,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useControllableValue } from "../useControllableValue.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import { FOCUSABLE_SELECTOR } from "../internal/focus.js";
import { useModalFocus } from "../internal/useModalFocus.js";
import { useOverlayLayer } from "../internal/useOverlayLayer.js";
import { usePortalMounted } from "../internal/usePortalMounted.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

export interface UseDialogOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  hasDescription?: boolean;
  /** dialog要素のid。省略時は自動生成し、triggerのaria-controlsも同じidを指す。 */
  id?: string;
}

/** モーダルの開閉、初期フォーカス、循環と復帰を管理する。 */
export function useDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  initialFocusRef,
  hasDescription = false,
  id,
}: UseDialogOptions = {}) {
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [currentOpen, setCurrentOpen] = useControllableValue(
    open,
    defaultOpen,
    onOpenChange,
  );
  const portalMounted = usePortalMounted();
  const titleId = useId();
  const descriptionId = useId();

  const openRef = useRef(currentOpen);
  openRef.current = currentOpen;

  const close = () => {
    // 保存などを待ってから古いcloseが呼ばれても、閉じた後に重ねて通知しない。
    if (openRef.current) {
      setCurrentOpen(false);
    }
  };

  const openDialog = () => {
    setCurrentOpen(true);
  };

  const toggleOpen = () => {
    if (currentOpen) {
      close();
    } else {
      openDialog();
    }
  };

  useModalFocus({
    visible: currentOpen && portalMounted,
    contentRef,
    initialFocusRef,
    triggerRef,
  });

  useOverlayLayer({
    open: currentOpen,
    modal: true,
    closeOnEscape,
    contentRef,
    close,
  });

  const handleBackdropPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!closeOnOutsidePress) {
      return;
    }

    // dialog内のpointerdownはbubbleしてくるため、backdrop自体を押した時だけ閉じる。
    if (event.target === event.currentTarget) {
      close();
    }
  };

  const generatedDialogId = useId();
  const dialogId = id ?? generatedDialogId;

  const getTriggerProps = <T extends HTMLElement = HTMLButtonElement>(
    props: HTMLAttributes<T> & { ref?: Ref<T> } = {},
  ): MergeProps<HTMLAttributes<T>, {
    "aria-controls": string | undefined;
    "aria-expanded": boolean;
    "aria-haspopup": "dialog";
    onClick: (event: ReactMouseEvent<T>) => void;
    ref: MergedRef<T>;
  }> => ({
    ...props,
    "aria-controls": currentOpen ? dialogId : undefined,
    "aria-expanded": currentOpen,
    "aria-haspopup": "dialog" as const,
    onClick: composeHandlers(props.onClick, toggleOpen),
    ref: mergeRefs(props.ref, (element: T | null) => {
      triggerRef.current = element;
    }),
  });

  const getContentProps = (
    props: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> } = {},
  ): MergeProps<HTMLAttributes<HTMLDivElement>, {
    id: string;
    role: "dialog" | "alertdialog";
    "aria-modal": true;
    "aria-labelledby": string;
    "aria-describedby": string | undefined;
    tabIndex: number;
    ref: MergedRef<HTMLDivElement>;
  }> => ({
    ...props,
    // triggerのaria-controlsと食い違わないよう、通常はoptionsのidで指定する。
    // 直接渡されたidも利用者の指定として上書きしない。
    id: props.id ?? dialogId,
    role: props.role === "alertdialog" ? "alertdialog" : "dialog",
    "aria-modal": true as const,
    "aria-labelledby": titleId,
    "aria-describedby": hasDescription ? descriptionId : undefined,
    tabIndex: props.tabIndex ?? -1,
    ref: mergeRefs(props.ref, (element: HTMLDivElement | null) => {
      contentRef.current = element;
    }),
  });

  const getBackdropProps = (props: HTMLAttributes<HTMLDivElement> = {}): MergeProps<HTMLAttributes<HTMLDivElement>, {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  }> => ({
    ...props,
    onPointerDown: composeHandlers(
      props.onPointerDown,
      handleBackdropPointerDown,
    ),
  });

  const getCloseProps = (
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ): MergeProps<ButtonHTMLAttributes<HTMLButtonElement>, {
    type: "button";
    onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  }> => ({
    ...props,
    type: "button" as const,
    onClick: composeHandlers(props.onClick, close),
  });

  return {
    open: currentOpen,
    portalMounted,
    triggerRef,
    contentRef,
    titleId,
    descriptionId,
    close,
    getTriggerProps,
    getContentProps,
    getBackdropProps,
    getCloseProps,
  };
}
