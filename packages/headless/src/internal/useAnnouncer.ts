/* 画面には出さず、読み上げソフトだけに結果を伝えるヘルパー。 */
import { useCallback, useEffect, useRef } from "react";

const HIDDEN_STYLE =
  "position:absolute;top:0;left:0;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";

/**
 * containerの中に読み上げ用の領域を置き、文を伝える関数を返す。
 * 利用側が部品を置き忘れても伝わるように、Reactの外で要素を追加する。
 * modalの外は読み上げの対象から外れるため、bodyではなくcontainerの中に置く。
 */
export function useAnnouncer(container: HTMLElement | null) {
  const regionRef = useRef<HTMLElement | null>(null);

  // 空の領域を先に置く。文と同時に追加すると、読み上げられないことがある。
  useEffect(() => {
    if (!container) {
      return;
    }

    const region = container.ownerDocument.createElement("div");
    region.setAttribute("role", "status");
    region.style.cssText = HIDDEN_STYLE;
    container.append(region);
    regionRef.current = region;

    return () => {
      regionRef.current = null;
      region.remove();
    };
  }, [container]);

  return useCallback((message: string) => {
    const region = regionRef.current;
    if (!region) {
      return;
    }

    // 同じ文が続いても読み上げられるように、要素ごと入れ替える。
    const text = region.ownerDocument.createElement("p");
    text.textContent = message;
    region.replaceChildren(text);
  }, []);
}
