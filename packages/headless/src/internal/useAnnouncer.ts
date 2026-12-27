/* 画面には出さず、読み上げソフトだけに結果を伝えるヘルパー。 */
import { useCallback, useEffect, useRef } from "react";

const HIDDEN_STYLE =
  "position:absolute;top:0;left:0;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";

/**
 * containerの中に読み上げ用の領域を置き、文を伝える関数を返す。
 * 利用側が部品を置き忘れても伝わるように、Reactの外で要素を追加する。
 * modalの外は読み上げの対象から外れることがあるため、できるだけ使う場所の近くを渡す。
 * 画面に出している文を読み上げる時は、roleを二重に付けないよう "live" を選ぶ。
 */
export function useAnnouncer(
  container: HTMLElement | "body" | null,
  kind: "status" | "live" = "status",
) {
  const regionRef = useRef<HTMLElement | null>(null);

  // 空の領域を先に置く。文と同時に追加すると、読み上げられないことがある。
  useEffect(() => {
    if (!container) {
      return;
    }

    const parent = container === "body" ? document.body : container;
    const region = parent.ownerDocument.createElement("div");
    if (kind === "status") {
      region.setAttribute("role", "status");
    } else {
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "true");
    }
    region.style.cssText = HIDDEN_STYLE;
    parent.append(region);
    regionRef.current = region;

    return () => {
      regionRef.current = null;
      region.remove();
    };
  }, [container, kind]);

  return useCallback((message: string) => {
    const region = regionRef.current;
    if (!region) {
      return;
    }

    if (!message) {
      region.replaceChildren();
      return;
    }

    // 同じ文が続いても読み上げられるように、要素ごと入れ替える。
    const text = region.ownerDocument.createElement("p");
    text.textContent = message;
    region.replaceChildren(text);
  }, []);
}
