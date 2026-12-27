/* Layerの中身から呼ぶcloseやEscapeで閉じる処理と、閉じた後にfocusをtriggerへ戻す処理をまとめたヘルパー。 */
import { useEffect, useRef, type RefObject } from "react";

export interface UseCloseFromContentOptions {
  open: boolean;
  /** 中身のDOMが実際に描画されているか。 */
  visible: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  dismiss: () => void;
  /** triggerへfocusを戻した直後に呼ぶ。 */
  onFocusReturn?: () => void;
}

/**
 * 閉じる前には、focusが失われるかを判断できない。
 * 中で開いた別のLayerはbodyへPortalされるためcontainsでは見つからず、controlledなら閉じないこともある。
 * そのため、中身が消えた後にfocusの行き先がなくなっていた時だけtriggerへ戻す。
 */
export function useCloseFromContent({
  open,
  visible,
  triggerRef,
  dismiss,
  onFocusReturn,
}: UseCloseFromContentOptions) {
  const requestedRef = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const requested = requestedRef.current;
    requestedRef.current = false;
    if (visible || !requested) {
      return;
    }

    const active = document.activeElement;
    if (active === null || active === document.body) {
      triggerRef.current?.focus();
      onFocusReturn?.();
    }
    // 表示が切り替わった時だけ判断する。
  }, [visible]);

  const close = () => {
    // 保存などを待ってから古いcloseが呼ばれても、閉じた後に重ねて通知しない。
    if (!openRef.current) {
      return;
    }

    requestedRef.current = true;
    dismiss();
  };

  const closeByEscape = () => {
    const active = document.activeElement;
    // マウスだけで開いた時など、もともとfocusがなければ、閉じた後も動かさない。
    if (active === null || active === document.body) {
      dismiss();
    } else {
      close();
    }
  };

  return { close, closeByEscape };
}
