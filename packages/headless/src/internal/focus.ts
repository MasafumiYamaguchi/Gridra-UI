/*
 * フォーカス移動の候補となるDOM要素の取得と、Tab移動をcontainer内で循環させるヘルパー。
 * focusはキーボード操作の行き先、selectはアプリが操作対象や表示対象として選んでいる状態を指す。
 * フォーカスを移しても選択が変わるとは限らず、このヘルパーは選択状態を扱わない。
 * 下のセレクターにあるselectはHTMLの<select>要素であり、選択状態を表す名前ではない。
 */

/** フォーカス移動の候補になる要素に一致するセレクター。 */
export const FOCUSABLE_SELECTOR =
  'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

/** ルート配下でFOCUSABLE_SELECTORに一致する要素をDOM順に返す。非表示かどうかは判定しない。 */
export function getFocusableElements(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

const returnTargets = new WeakMap<Element, HTMLElement>();

/** 画面から消える要素について、その中からほかへ移ったフォーカスの戻り先を覚える。 */
export function setReturnTarget(removed: Element, target: HTMLElement) {
  returnTargets.set(removed, target);
}

/** 要素が残っていればその要素を、消えていれば覚えておいた戻り先を返す。 */
export function getReturnTarget(element: HTMLElement): HTMLElement | undefined {
  if (element.isConnected) {
    return element;
  }

  // 消えた要素も、一緒に消えた親まではたどれる。
  for (let node: Element | null = element; node; node = node.parentElement) {
    const target = returnTargets.get(node);
    if (target?.isConnected) {
      return target;
    }
  }

  return undefined;
}

/**
 * trapTabFocusが参照するキーボードイベントの最小形。
 * documentに登録するDOMのKeyboardEventと、要素のonKeyDownで受けるReactのKeyboardEventの両方を渡せるようにする。
 */
export interface TabFocusKeyboardEvent {
  key: string;
  shiftKey: boolean;
  preventDefault: () => void;
}

/**
 * Tab / Shift+Tabでのfocus移動をcontainers内で循環させ、背後のページへfocusが抜けないようにする。
 * containerが複数ある場合は、DOM上の位置に関係なく渡された順につなげる。
 * Tab以外のキーでは何もしない。伝播の停止は呼び出し側の都合なので、ここでは行わない。
 */
export function trapTabFocus(
  containers: readonly HTMLElement[],
  event: TabFocusKeyboardEvent,
): void {
  if (event.key !== "Tab") {
    return;
  }

  const groups = containers
    .map((container) => ({
      container,
      focusable: getFocusableElements(container),
    }))
    .filter(({ focusable }) => focusable.length > 0);

  // 移動先がないままブラウザ既定のTab移動を許すとcontainersの外へ出るため、移動自体を止める。
  if (groups.length === 0) {
    event.preventDefault();

    return;
  }

  const active = groups[0].container.ownerDocument.activeElement;
  const index = groups.findIndex(({ container }) => container.contains(active));
  const current = groups[index]?.focusable;

  // container内の端以外ではブラウザ既定の順送りに任せ、端かcontainersの外にfocusがある時だけ移す。
  if (event.shiftKey) {
    if (!current || active === current[0]) {
      event.preventDefault();
      const previous = groups[index > 0 ? index - 1 : groups.length - 1].focusable;
      previous[previous.length - 1].focus();
    }

    return;
  }

  if (!current || active === current[current.length - 1]) {
    event.preventDefault();
    groups[(index + 1) % groups.length].focusable[0].focus();
  }
}
