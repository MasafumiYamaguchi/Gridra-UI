import { Children, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { Box, type BoxProps } from "../Box/index.js";

type StackDirection = "vertical" | "horizontal";
type StackGap = "none" | "xs" | "sm" | "md" | "lg";
type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
type StackJustify = "start" | "center" | "end" | "between";

export interface StackProps extends Omit<BoxProps, "display" | "gap"> {
  align?: StackAlign;
  direction?: StackDirection;
  gap?: StackGap;
  inline?: boolean;
  justify?: StackJustify;
  reverse?: boolean;
  rowGap?: StackGap;
  separator?: ReactNode;
  wrap?: boolean;
}

export function Stack({
  align = "stretch",
  children,
  className,
  direction = "vertical",
  gap = "md",
  inline = false,
  justify = "start",
  reverse = false,
  rowGap,
  separator,
  wrap = false,
  ...props
}: StackProps) {
  const stackClassName = cx(
    "gridra-stack",
    `gridra-stack--${direction}${reverse ? "-reverse" : ""}`,
    `gridra-stack--gap-${gap}`,
    rowGap ? `gridra-stack--row-gap-${rowGap}` : null,
    `gridra-stack--align-${align}`,
    `gridra-stack--justify-${justify}`,
    wrap ? "gridra-stack--wrap" : null,
    className,
  );
  let content = children;
  if (separator !== undefined) {
    const items = Children.toArray(children).filter((child) => child !== "");
    content = items.flatMap((child, index) => index === 0 ? [child] : [
      <span className="gridra-stack__separator" key={`separator-${index}`}>
        {separator}
      </span>,
      child,
    ]);
  }
  return (
    <Box className={stackClassName} display={inline ? "inline-flex" : "flex"} {...props}>
      {content}
    </Box>
  );
}

export interface StackItemProps extends HTMLAttributes<HTMLSpanElement> {
  grow?: boolean;
}

export function StackItem({ children, className, grow = false, ...props }: StackItemProps) {
  return (
    <span className={cx("gridra-stack-item", grow && "gridra-stack-item--grow", className)} {...props}>
      {children}
    </span>
  );
}
