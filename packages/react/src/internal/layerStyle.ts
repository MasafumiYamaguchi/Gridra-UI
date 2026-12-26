import type { CSSProperties } from "react";

// 長さではないキーワードはtheme側の`min()`の中で無効になり、上限ごと消えるため、画面幅に置き換える。
const UNBOUNDED_MAX_WIDTHS = new Set(["none", "max-content", "fit-content"]);

function toMaxWidthValue(maxWidth: NonNullable<CSSProperties["maxWidth"]>) {
  if (typeof maxWidth === "number") {
    return `${maxWidth}px`;
  }

  return UNBOUNDED_MAX_WIDTHS.has(maxWidth) ? "100vw" : maxWidth;
}

/**
 * Portal先の浮動要素のstyleを組み立てる。
 * inlineの`max-width`はtheme側の画面幅の上限（`min(..., 100vw)`）を打ち消すため、
 * `maxWidth`だけはCSS変数で渡し、狭い画面ではみ出さないようにする。
 */
export function getLayerStyle(
  inherited: CSSProperties,
  style: CSSProperties | undefined,
  maxWidthVariable: `--${string}`,
  sizeVariables: readonly `--${string}`[] = [],
): CSSProperties {
  const { maxWidth, ...rest } = style ?? {};
  const result: Record<string, unknown> = { ...inherited };
  // テーマの引き継ぎには外側のLayerの大きさも含まれるため打ち消す。利用側が変数を直接書いた場合は優先する。
  for (const name of [maxWidthVariable, ...sizeVariables]) {
    result[name] = undefined;
  }
  Object.assign(result, rest);
  if (maxWidth !== undefined) {
    result[maxWidthVariable] = toMaxWidthValue(maxWidth);
  }

  return result;
}
