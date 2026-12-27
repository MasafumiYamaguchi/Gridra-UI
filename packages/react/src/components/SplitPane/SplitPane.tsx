import {
  Children,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import { useSplitPane, type Orientation } from "@gridra-ui/headless";
import {
  DEFAULT_SPLIT_PANE_MAX_SIZE,
  DEFAULT_SPLIT_PANE_MIN_SIZE,
} from "@gridra-ui/headless/internal";
import { cx } from "../../internal/classNames.js";

export type { Orientation } from "@gridra-ui/headless";

export interface SplitPaneProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  orientation?: Orientation;
  /** 各paneの割合 (%)。paneと違う数を渡した時は使わない。 */
  sizes?: number[];
  defaultSizes?: number[];
  /** 2paneでは先頭のpane、3paneではすべてのpaneの最小の割合。maxSizeも同じ。 */
  minSize?: number;
  maxSize?: number;
  onSizesChange?: (next: number[], previous: number[]) => void;
}

// pane の並び順ごとの役割名。範囲外は最後の pane と同じ扱いにする。
const PANE_ROLES = ["primary", "secondary", "tertiary"] as const;

export function SplitPane({
  children,
  className,
  defaultSizes,
  maxSize = DEFAULT_SPLIT_PANE_MAX_SIZE,
  minSize = DEFAULT_SPLIT_PANE_MIN_SIZE,
  onSizesChange,
  onKeyDown,
  orientation = "horizontal",
  sizes,
  style,
  ...props
}: SplitPaneProps) {
  const childArray = Children.toArray(children);
  const {
    paneCount,
    sizes: currentSizes,
    getSeparatorProps,
    getContainerProps,
  } = useSplitPane({
    paneCount: childArray.length,
    orientation,
    sizes,
    defaultSizes,
    minSize,
    maxSize,
    onSizesChange,
    onKeyDown,
  });
  const isThreePane = paneCount === 3;
  const paneNodes = childArray.slice(0, paneCount);
  // 計算した比率をCSS変数へ集約し、orientationごとの配置はCSSへ委ねる。
  const paneStyle = {
    ...style,
    "--gridra-split-pane-size": `${currentSizes[0]}%`,
    "--gridra-split-pane-size-fr": `${currentSizes[0]}fr`,
    "--gridra-split-pane-rest-fr": `${100 - currentSizes[0]}fr`,
    ...(isThreePane
      ? {
          "--gridra-split-pane-size-a": `${currentSizes[0]}%`,
          "--gridra-split-pane-size-b": `${currentSizes[1]}%`,
          "--gridra-split-pane-size-c": `${currentSizes[2]}%`,
          "--gridra-split-pane-size-a-fr": `${currentSizes[0]}fr`,
          "--gridra-split-pane-size-b-fr": `${currentSizes[1]}fr`,
          "--gridra-split-pane-size-c-fr": `${currentSizes[2]}fr`,
        }
      : null),
  } as CSSProperties;

  const splitPaneClassName = cx("gridra-split-pane", `gridra-split-pane--${orientation}`, isThreePane && "gridra-split-pane--three", className);

  return (
    <div
      className={splitPaneClassName}
      {...getContainerProps()}
      style={paneStyle}
      {...props}
    >
      {Array.from({ length: paneCount }).map((_, paneIndex) => {
        const paneNode = paneNodes[paneIndex] ?? null;
        const paneClassName = `gridra-split-pane__pane gridra-split-pane__pane--${PANE_ROLES[paneIndex] ?? "tertiary"}`;

        return (
          <div className={paneClassName} key={`pane-${paneIndex}`}>
            {paneNode}
          </div>
        );
      })}
      {Array.from({ length: paneCount - 1 }).map((_, separatorIndex) => (
        <div
          {...getSeparatorProps(separatorIndex)}

          className={`gridra-split-pane__separator gridra-split-pane__separator--${separatorIndex + 1}`}
          key={`separator-${separatorIndex}`}
        />
      ))}
    </div>
  );
}
