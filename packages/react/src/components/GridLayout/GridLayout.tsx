import type { CSSProperties, ReactNode } from "react";
import { formatCssLength } from "@gridra-ui/core/internal";
import { Box, type BoxProps } from "../Box/index.js";
import { cx } from "../../internal/classNames.js";

type GridLayoutGap = "none" | "xs" | "sm" | "md" | "lg";
type GridLayoutAlign = "start" | "center" | "end" | "stretch";
type GridLayoutJustify = "start" | "center" | "end" | "stretch";

export interface GridLayoutProps extends Omit<
  BoxProps,
  "display" | "gap"
> {
  align?: GridLayoutAlign;
  columnGap?: GridLayoutGap;
  columns?: number | "auto";
  gap?: GridLayoutGap;
  justify?: GridLayoutJustify;
  minColumnWidth?: number | string;
  rowGap?: GridLayoutGap;
}

export function GridLayout({
  align = "stretch",
  children,
  className,
  columnGap,
  columns = "auto",
  gap = "md",
  justify = "stretch",
  minColumnWidth = "160px",
  rowGap,
  style,
  ...props
}: GridLayoutProps) {
  // 列挙可能な状態はclassへ、任意値になり得る列数/幅はCSS変数へ分けて扱う。
  const layoutClassName = cx(
    "gridra-grid-layout",
    `gridra-grid-layout--columns-${typeof columns === "number" ? "fixed" : columns}`,
    `gridra-grid-layout--gap-${gap}`,
    columnGap ? `gridra-grid-layout--column-gap-${columnGap}` : null,
    rowGap ? `gridra-grid-layout--row-gap-${rowGap}` : null,
    `gridra-grid-layout--align-${align}`,
    `gridra-grid-layout--justify-${justify}`,
    className,
  );
  const layoutStyle: CSSProperties = {
    ...style,
    ...(typeof columns === "number"
      ? { "--gridra-grid-layout-columns": safeRepeatCount(columns).toString() }
      : {
          "--gridra-grid-layout-min-column-width":
            formatCssLength(minColumnWidth),
        }),
  } as CSSProperties;

  return (
    <Box
      className={layoutClassName}
      display="grid"
      style={layoutStyle}
      {...props}
    >
      {children as ReactNode}
    </Box>
  );
}

// CSS repeat()に渡す列数が無効値にならないよう、コンポーネント境界で丸める。
function safeRepeatCount(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  return Math.floor(value);
}
