import type { ComponentSize } from "@gridra-ui/headless";
import type { DetailedReactHTMLElement, HTMLAttributes, ReactNode } from "react";
import { createElement } from "react";
import { cx } from "../../internal/classNames.js";

type ListAs = "ul" | "ol";
type ListSize = ComponentSize;
type ListDensity = "compact" | "normal" | "relaxed";

export interface ListProps extends HTMLAttributes<HTMLElement> {
  as?: ListAs;
  dividers?: boolean;
  items?: ReactNode[];
  marker?: "default" | "none";
  size?: ListSize;
  density?: ListDensity;
}

// createElementの推論結果(属性一覧)が配布する型定義へ展開されないよう、戻り値型を明示する。
export function List({
  as = "ul",
  children,
  className,
  dividers = false,
  items,
  marker = "default",
  size = "md",
  density = "normal",
  ...props
}: ListProps): DetailedReactHTMLElement<HTMLAttributes<HTMLElement> & { className: string }, HTMLElement> {
  const rootClassName = cx(
    "gridra-list",
    `gridra-list--${size}`,
    `gridra-list--${density}`,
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
