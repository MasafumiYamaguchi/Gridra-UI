import type { CSSProperties, HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { useLabels } from "../../internal/labels.js";

type SpinnerSize = "sm" | "md" | "lg" | number | string;
type SpinnerSpeed = "slow" | "normal" | "fast";
type SpinnerTone = "default" | "muted" | "accent";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  label?: string;
  size?: SpinnerSize;
  speed?: SpinnerSpeed;
  tone?: SpinnerTone;
}

export function Spinner({
  "aria-label": ariaLabel,
  className,
  label,
  size = "md",
  speed = "normal",
  style,
  tone = "default",
  ...props
}: SpinnerProps) {
  const text = useLabels().spinner;
  // preset名はmodifier class、それ以外のサイズはCSS変数で表現する。
  const spinnerClassName = cx(
    "gridra-spinner",
    typeof size === "string" && isPresetSize(size) && `gridra-spinner--${size}`,
    `gridra-spinner--${tone}`,
    `gridra-spinner--${speed}`,
    className,
  );
  const spinnerStyle = {
    ...style,
    ...getCustomSizeStyle(size)
  } as CSSProperties;

  return (
    <span aria-label={ariaLabel ?? label ?? text.loading} className={spinnerClassName} role="status" style={spinnerStyle} {...props}>
      <span className="gridra-spinner__track" aria-hidden="true" />
    </span>
  );
}

function isPresetSize(size: string): size is "sm" | "md" | "lg" {
  return size === "sm" || size === "md" || size === "lg";
}

function getCustomSizeStyle(size: SpinnerSize): CSSProperties | undefined {
  // presetはCSS側に定義済みなので、inline styleを追加しない。
  if (typeof size === "string" && isPresetSize(size)) {
    return undefined;
  }

  // 数値はpxへ変換し、文字列なら任意のCSS長として扱う。
  const normalizedSize = typeof size === "number" ? `${size}px` : size;

  return {
    "--gridra-spinner-size": normalizedSize
  } as CSSProperties;
}
