/* 浮動要素の位置を計算し直す契機をまとめたヘルパー。座標の決め方は呼び出し側が持つ。 */
import { useRef, type RefObject } from "react";
import { useClientLayoutEffect } from "./useClientLayoutEffect.js";

/** 表示中は、描画・浮動要素の寸法変更・リサイズ・スクロールのたびに `update` を呼ぶ。 */
export function useFloatingUpdates(
  active: boolean,
  floatingRef: RefObject<HTMLElement | null>,
  update: () => void,
) {
  const latestRef = useRef(update);

  // 内容やテーマの変化で実寸が変わる契機を依存配列で網羅できないため、毎commit計測する。
  // 座標が同じならstateを変えないことを `update` 側で守り、再レンダーの連鎖を防ぐ。
  useClientLayoutEffect(() => {
    latestRef.current = update;
    if (active) {
      update();
    }
  });

  // 購読は表示の切り替え時だけ行い、レンダーのたびに登録し直さない。
  useClientLayoutEffect(() => {
    if (!active) {
      return;
    }

    const run = () => latestRef.current();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(run);
    if (floatingRef.current) {
      observer?.observe(floatingRef.current);
    }
    window.addEventListener("resize", run);
    window.addEventListener("scroll", run, true);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", run);
      window.removeEventListener("scroll", run, true);
    };
  }, [active, floatingRef]);
}
