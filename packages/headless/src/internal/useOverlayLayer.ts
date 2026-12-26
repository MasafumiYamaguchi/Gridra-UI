/*
 * 開いているoverlayの重なり順を1か所で管理し、Escape、外側pointerdown、Tabをどのoverlayが受け取るか決めるヘルパー。
 * overlayごとにdocumentを監視すると、背後のoverlayまで同じ操作に反応するため、listenerは全体で1組だけ持つ。
 */
import { useEffect, useRef, type RefObject } from "react";
import { trapTabFocus } from "./focus.js";

export interface UseOverlayLayerOptions {
  open: boolean;
  /** open中でも表示されない場合はtrue。閉じている時と同じく、重なり順に加えない。 */
  disabled?: boolean;
  /**
   * 背後の操作を遮るoverlayかどうか。
   * trueなら `closeOnEscape` がfalseでもEscapeを受け止め、外側pointerdownも背後へ渡さない。
   * Tabは、最前面のmodalとその手前にあるoverlayの中で循環する。
   */
  modal?: boolean;
  closeOnEscape: boolean;
  /** modalのbackdropのように、外側を押した時の処理を自分で持つ場合は指定しない。 */
  closeOnOutsidePress?: boolean;
  contentRef: RefObject<HTMLElement | null>;
  /** 開くために操作した要素。内側のpointerdownで閉じると、開閉の操作と競合するため除外する。 */
  triggerRef?: RefObject<HTMLElement | null>;
  close: () => void;
  /** Escapeで閉じる時だけfocusを戻すなど、処理を分けたい場合に指定する。省略時は `close` を使う。 */
  closeByEscape?: () => void;
}

interface OverlayLayer {
  order: number;
  getOptions: () => UseOverlayLayerOptions;
}

const layers = new Set<OverlayLayer>();
/** 通知のように、どのoverlayよりも手前に出るもの。重なり順やEscapeには関わらない。 */
const frontRegions = new Set<RefObject<HTMLElement | null>>();
let lastOrder = 0;

/** 処理中に閉じたoverlayが取り除かれても判定が変わらないよう、その時点の並びを前面から順に返す。 */
function getLayersFromFront(): UseOverlayLayerOptions[] {
  return Array.from(layers)
    .sort((a, b) => b.order - a.order)
    .map((layer) => layer.getOptions());
}

function handleEscape(event: KeyboardEvent) {
  const top = getLayersFromFront().find(
    (layer) => layer.closeOnEscape || layer.modal,
  );

  if (top?.closeOnEscape) {
    event.preventDefault();
    (top.closeByEscape ?? top.close)();
  }
}

function handleTab(event: KeyboardEvent) {
  // エディターの字下げなど、focus中の要素がTabを処理した場合は移動させない。
  if (event.defaultPrevented) {
    return;
  }

  const fromFront = getLayersFromFront();
  const modalIndex = fromFront.findIndex((layer) => layer.modal);
  if (modalIndex === -1) {
    return;
  }

  // modalの手前にあるPopoverなどはbodyへPortalされ、modalのDOMには含まれない。
  // modalだけで循環させるとキーボードで中へ入れないため、背面から順につなげて循環させる。
  const containers = fromFront
    .slice(0, modalIndex + 1)
    .reverse()
    .flatMap((layer) => layer.contentRef.current ?? []);
  if (containers.length > 0) {
    // 通知の閉じるボタンにも、modalを開いたままキーボードで届くようにする。
    const regions = Array.from(frontRegions).flatMap(
      (region) => region.current ?? [],
    );
    trapTabFocus([...containers, ...regions], event);
  }
}

function handleDocumentKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    handleEscape(event);
  } else if (event.key === "Tab") {
    handleTab(event);
  }
}

function handleDocumentPointerDown(event: PointerEvent) {
  const target = event.target as Node | null;
  if (!target) {
    return;
  }

  // 通知を操作しても、背後のoverlayの外側を押したとはみなさない。
  for (const region of frontRegions) {
    if (region.current?.contains(target)) {
      return;
    }
  }

  const fromFront = getLayersFromFront();
  const findByContent = (node: Node) =>
    fromFront.find((layer) => layer.contentRef.current?.contains(node));

  // 押されたoverlayに加え、それを開いた側のoverlayも内側として扱う。
  // Portalされた子は親のDOMに含まれないため、triggerがどのoverlayの中にあるかで親をたどる。
  const pressed = new Set<UseOverlayLayerOptions>();
  let current = findByContent(target);
  while (current && !pressed.has(current)) {
    pressed.add(current);
    const trigger = current.triggerRef?.current;
    current = trigger ? findByContent(trigger) : undefined;
  }

  for (const layer of fromFront) {
    if (
      layer.closeOnOutsidePress &&
      !pressed.has(layer) &&
      !layer.triggerRef?.current?.contains(target)
    ) {
      layer.close();
    }

    // modalより背後は操作できないため、外側を押したとはみなさない。
    if (layer.modal) {
      return;
    }
  }
}

/** 表示中のmodalの要素を、前面から順に返す。 */
export function getModalsFromFront(): HTMLElement[] {
  return getLayersFromFront().flatMap((layer) =>
    layer.modal ? (layer.contentRef.current ?? []) : [],
  );
}

/** どのoverlayよりも手前に出る領域を登録する。 */
export function useFrontRegion(
  ref: RefObject<HTMLElement | null>,
  visible: boolean,
) {
  useEffect(() => {
    if (!visible) {
      return;
    }

    frontRegions.add(ref);

    return () => {
      frontRegions.delete(ref);
    };
  }, [ref, visible]);
}

/** 表示されている間だけ重なり順に加わり、自分が受け取るべき操作の時だけ `close` を呼ぶ。 */
export function useOverlayLayer(options: UseOverlayLayerOptions) {
  // 設定の変更で重なり順が入れ替わらないよう、登録し直さずに最新の値をrefで参照する。
  const latestRef = useRef(options);
  latestRef.current = options;

  // disabledの解除で再び表示されると、Portalはbodyの末尾へ追加され最前面に描画される。
  // 見た目と操作の順序がずれないよう、disabledの間は閉じたものとして順番を取り直す。
  const visible = options.open && !options.disabled;

  // effectは子が先に実行されるため、親子が同時に開くと登録順では親が前面になってしまう。
  // renderは親が先なので、表示する時のrenderで順番を決める。
  const orderRef = useRef(0);
  if (!visible) {
    orderRef.current = 0;
  } else if (orderRef.current === 0) {
    lastOrder += 1;
    orderRef.current = lastOrder;
  }

  useEffect(() => {
    if (!visible) {
      return;
    }

    const layer: OverlayLayer = {
      order: orderRef.current,
      getOptions: () => latestRef.current,
    };

    if (layers.size === 0) {
      document.addEventListener("keydown", handleDocumentKeyDown);
      document.addEventListener("pointerdown", handleDocumentPointerDown, true);
    }
    layers.add(layer);

    return () => {
      layers.delete(layer);
      if (layers.size === 0) {
        document.removeEventListener("keydown", handleDocumentKeyDown);
        document.removeEventListener(
          "pointerdown",
          handleDocumentPointerDown,
          true,
        );
      }
    };
  }, [visible]);
}
