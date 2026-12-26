import { createElement, forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

// Boxは低レベルなレイアウトプリミティブとして、意味要素(as)とGridraの見た目tokenだけを橋渡しする。
type BoxAs =
  | "div"
  | "section"
  | "article"
  | "aside"
  | "header"
  | "footer"
  | "main"
  | "span";

type BoxPadding = "none" | "xs" | "sm" | "md" | "lg";
type BoxSurface = "none" | "surface" | "raised" | "input" | "selected";
type BoxBorder = "none" | "default" | "strong";
type BoxRadius = "none" | "sm" | "md";
type BoxDisplay = "block" | "flex" | "grid" | "inline-flex";
type BoxGap = "none" | "xs" | "sm" | "md" | "lg";
type BoxScroll = "none" | "auto" | "x" | "y";

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  as?: BoxAs;
  border?: BoxBorder;
  display?: BoxDisplay;
  fullHeight?: boolean;
  fullWidth?: boolean;
  gap?: BoxGap;
  minHeightZero?: boolean;
  minWidthZero?: boolean;
  padding?: BoxPadding;
  paddingX?: BoxPadding;
  paddingY?: BoxPadding;
  radius?: BoxRadius;
  scroll?: BoxScroll;
  surface?: BoxSurface;
}

export const Box = forwardRef<HTMLElement, BoxProps>(function Box({
  as = "div",
  border,
  children,
  className,
  display,
  fullHeight = false,
  fullWidth = false,
  gap,
  minHeightZero = false,
  minWidthZero = false,
  padding,
  paddingX,
  paddingY,
  radius,
  scroll,
  surface,
  ...props
}, ref) {
  // paddingやsurfaceなどの列挙値はclassに閉じ込め、任意のstyle計算は上位コンポーネントに任せる。
  const boxClassName = cx(
    "gridra-box",
    padding ? `gridra-box--padding-${padding}` : null,
    paddingX ? `gridra-box--padding-x-${paddingX}` : null,
    paddingY ? `gridra-box--padding-y-${paddingY}` : null,
    surface ? `gridra-box--surface-${surface}` : null,
    border ? `gridra-box--border-${border}` : null,
    radius ? `gridra-box--radius-${radius}` : null,
    display ? `gridra-box--display-${display}` : null,
    gap ? `gridra-box--gap-${gap}` : null,
    fullWidth ? "gridra-box--full-width" : null,
    fullHeight ? "gridra-box--full-height" : null,
    scroll ? `gridra-box--scroll-${scroll}` : null,
    minWidthZero ? "gridra-box--min-width-zero" : null,
    minHeightZero ? "gridra-box--min-height-zero" : null,
    className
  );

  return createElement(
    as,
    { className: boxClassName, ...props, ref },
    children as ReactNode
  );
});
