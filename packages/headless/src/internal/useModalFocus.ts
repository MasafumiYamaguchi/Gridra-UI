/* modalを開いた時のfocus移動と、閉じた時の復帰をまとめたヘルパー。Tabの循環はuseOverlayLayerで扱う。 */
import { useEffect, useInsertionEffect, useRef, type RefObject } from "react";
import { FOCUSABLE_SELECTOR, getReturnTarget } from "./focus.js";

export interface UseModalFocusOptions {
  /** modalのDOMが実際に描画されているか。openだけを渡すと、Portalの描画前に移動先を探してしまう。 */
  visible: boolean;
  contentRef: RefObject<HTMLElement | null>;
  /** 最初にfocusする要素。なければautoFocusの要素、最初の操作可能な要素、modal自体の順に使う。 */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** 開く前にfocusがなかった時の復帰先。 */
  triggerRef?: RefObject<HTMLElement | null>;
}

export function useModalFocus({
  visible,
  contentRef,
  initialFocusRef,
  triggerRef,
}: UseModalFocusOptions) {
  const previousFocusRef = useRef<Element | null>(null);

  // 中の要素のautoFocusはlayout effectより先に働くため、それより早いinsertion effectで記録する。
  useInsertionEffect(() => {
    previousFocusRef.current = visible ? document.activeElement : null;
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const previous = previousFocusRef.current;
    const content = contentRef.current;
    // ReactはautoFocusを属性として出力せず、描画した時にfocusを移す。そのため、すでに中にあるfocusで見分ける。
    const active = document.activeElement;
    const autoFocused =
      active instanceof HTMLElement &&
      active !== content &&
      content?.contains(active)
        ? active
        : null;
    const initial =
      initialFocusRef?.current ??
      autoFocused ??
      content?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
      content;
    initial?.focus();

    return () => {
      // Safariのようにボタンを押してもfocusが移らない環境では、直前のfocusがbodyになる。
      const target =
        previous instanceof HTMLElement && previous !== document.body
          ? getReturnTarget(previous)
          : undefined;
      (target ?? triggerRef?.current)?.focus();
    };
    // refの参照が変わっても、開いている間にfocusを奪い直さない。
  }, [visible]);
}
