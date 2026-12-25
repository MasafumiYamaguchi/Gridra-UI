/* Portalの描画先であるdocument.bodyを参照してよいかを、全overlayで同じ条件にそろえるヘルパー。 */
import { useState } from "react";
import { useClientLayoutEffect } from "./useClientLayoutEffect.js";

/**
 * サーバー描画とhydrationの間はfalse、mount後にtrueを返す。
 *
 * クライアントだけの描画でも、初回のcommitではあえてfalseのままにする。
 * 最初から開いた親子を同じcommitで描画すると、Reactは子のPortalを先にbodyへ追加するため、親が子を覆ってしまう。
 * 1段ずつ描画すれば、開いた順とDOM順がそろう。layout effectなので、閉じた画面が一度表示されることはない。
 */
export function usePortalMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useClientLayoutEffect(() => setMounted(true), []);

  return mounted;
}
