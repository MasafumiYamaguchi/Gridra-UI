import type { ReactNode } from "react";

/** 中身のノード。関数なら、中から閉じるための `close` を受け取る。 */
export type LayerContent =
  | ReactNode
  | ((props: { close: () => void }) => ReactNode);

export function renderLayerContent(content: LayerContent, close: () => void) {
  return typeof content === "function" ? content({ close }) : content;
}
