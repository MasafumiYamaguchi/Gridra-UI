/* 開いているoverlayの重なり順を管理し、Escapeを最前面の1つだけへ渡すヘルパー。 */
import { useEffect, useRef } from "react";

interface EscapeLayer {
  order: number;
  /** Escapeを受け取らず、下のlayerへ渡す場合にtrueを返す。 */
  isSkipped: () => boolean;
  handleEscape: (event: KeyboardEvent) => void;
}

const layers = new Set<EscapeLayer>();
let lastOrder = 0;

// overlayごとにlistenerを持つと、先に閉じたoverlayがlistenerの合間に取り除かれ、
// 1回のEscapeで次のoverlayまで最前面と判定され得る。判定が1回で済むよう、listenerは全体で1つにする。
function handleDocumentKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape") {
    return;
  }

  let top: EscapeLayer | undefined;
  for (const layer of layers) {
    if (!layer.isSkipped() && (!top || layer.order > top.order)) {
      top = layer;
    }
  }

  top?.handleEscape(event);
}

export interface UseEscapeLayerOptions {
  open: boolean;
  closeOnEscape: boolean;
  /** open中でも表示されない場合はtrue。閉じている時と同じく、重なり順に加えない。 */
  disabled?: boolean;
  /**
   * 背後の操作を遮るoverlayかどうか。
   * trueなら `closeOnEscape` がfalseでもEscapeを受け止め、背後のoverlayを閉じさせない。
   */
  modal?: boolean;
  onEscape: () => void;
}

/** 表示されている間だけ重なり順に加わり、最前面にある時だけ `onEscape` を呼ぶ。 */
export function useEscapeLayer({
  open,
  closeOnEscape,
  disabled = false,
  modal = false,
  onEscape,
}: UseEscapeLayerOptions) {
  // 設定の変更で重なり順が入れ替わらないよう、登録し直さずに最新の値をrefで参照する。
  const latestRef = useRef({ closeOnEscape, modal, onEscape });
  latestRef.current = { closeOnEscape, modal, onEscape };

  // disabledの解除で再び表示されると、Portalはbodyの末尾へ追加され最前面に描画される。
  // 見た目とEscapeの順序がずれないよう、disabledの間は閉じたものとして順番を取り直す。
  const visible = open && !disabled;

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

    const layer: EscapeLayer = {
      order: orderRef.current,
      isSkipped: () => {
        const latest = latestRef.current;

        return !latest.closeOnEscape && !latest.modal;
      },
      handleEscape: (event) => {
        if (latestRef.current.closeOnEscape) {
          event.preventDefault();
          latestRef.current.onEscape();
        }
      },
    };

    if (layers.size === 0) {
      document.addEventListener("keydown", handleDocumentKeyDown);
    }
    layers.add(layer);

    return () => {
      layers.delete(layer);
      if (layers.size === 0) {
        document.removeEventListener("keydown", handleDocumentKeyDown);
      }
    };
  }, [visible]);
}
