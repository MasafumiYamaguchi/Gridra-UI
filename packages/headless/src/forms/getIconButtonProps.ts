import type { ButtonHTMLAttributes } from "react";
import {
  getButtonProps,
  type ButtonBehaviorOptions,
} from "./getButtonProps.js";

export interface IconButtonBehaviorOptions extends ButtonBehaviorOptions {
  label: string;
}

/**
 * アイコンボタンの名前と操作ロックを解決する。
 *
 * loading中とdisabled中は`getButtonProps`で同時に管理し、disabled属性を制御する。
 * `title`未指定時はlabelを使い、ホバー時のツールチップでもアイコンの意味を伝える。
 */
export function getIconButtonProps({
  label,
  title,
  ...props
}: IconButtonBehaviorOptions): ButtonHTMLAttributes<HTMLButtonElement> {
  return getButtonProps({
    "aria-label": label,
    title: title ?? label,
    ...props,
  });
}
