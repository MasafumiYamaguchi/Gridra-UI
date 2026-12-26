import { getProgress } from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

type ProgressSize = "sm" | "md" | "lg";

type ProgressTone =
  "default" | "muted" | "accent" | "success" | "warning" | "danger";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  max?: number;
  size?: ProgressSize;
  tone?: ProgressTone;
  value?: number;
}

export function Progress({
  className,
  label,
  max = 100,
  size = "md",
  tone = "default",
  value,
  ...props
}: ProgressProps) {
  const { isIndeterminate, percent, rootProps } = getProgress({
    value,
    max,
    label,
  });

  const rootClassName = cx("gridra-progress", `gridra-progress--${size}`, `gridra-progress--${tone}`, isIndeterminate && "gridra-progress--indeterminate", className);

  return (
    <div className={rootClassName} {...rootProps} {...props}>
      <div
        className="gridra-progress__fill"
        style={isIndeterminate ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}
