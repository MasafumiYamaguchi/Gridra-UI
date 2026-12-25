import type { DetailedReactHTMLElement, HTMLAttributes, ReactNode } from "react";
import { createElement } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraListAs = "ul" | "ol";
export type GridraListSize = "sm" | "md" | "lg";
export type GridraListSpacing = "compact" | "normal" | "relaxed";

export interface GridraListProps extends HTMLAttributes<HTMLElement> {
  as?: GridraListAs;
  dividers?: boolean;
  items?: ReactNode[];
  marker?: "default" | "none";
  size?: GridraListSize;
  spacing?: GridraListSpacing;
}

// createElementの推論結果(属性一覧)が配布する型定義へ展開されないよう、戻り値型を明示する。
export function GridraList({
  as = "ul",
  children,
  className,
  dividers = false,
  items,
  marker = "default",
  size = "md",
  spacing = "normal",
  ...props
}: GridraListProps): DetailedReactHTMLElement<HTMLAttributes<HTMLElement> & { className: string }, HTMLElement> {
  const rootClassName = cx(
    "gridra-list",
    `gridra-list--${size}`,
    `gridra-list--${spacing}`,
    `gridra-list--marker-${marker}`,
    dividers && "gridra-list--dividers",
    className,
  );

  const content = items
    ? items.map((item, index) => (
        <li className="gridra-list__item" key={index}>
          {item}
        </li>
      ))
    : children;

  return createElement(as, { className: rootClassName, ...props }, content);
}
