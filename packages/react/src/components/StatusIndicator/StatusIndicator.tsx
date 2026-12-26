import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type StatusIndicatorTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent";
type StatusIndicatorSize = "sm" | "md";

export interface StatusIndicatorProps
  extends HTMLAttributes<HTMLSpanElement> {
  label?: ReactNode;
  pulse?: boolean;
  size?: StatusIndicatorSize;
  tone?: StatusIndicatorTone;
}

export const StatusIndicator = forwardRef<HTMLSpanElement, StatusIndicatorProps>(function StatusIndicator({
  className,
  label,
  pulse = false,
  size = "md",
  tone = "neutral",
  ...props
}, ref) {
  // pulseは状態値ではなく、注意を促す視覚的なアニメーションmodifierとして扱う。
  const rootClassName = cx(
    "gridra-status-indicator",
    `gridra-status-indicator--${tone}`,
    `gridra-status-indicator--${size}`,
    pulse && "gridra-status-indicator--pulse",
    className,
  );

  return (
    <span className={rootClassName} {...props} ref={ref}>
      {/* 色付きdotは装飾として隠し、状態の意味はlabelで伝える。 */}
      <span aria-hidden="true" className="gridra-status-indicator__dot" />
      {label ? (
        <span className="gridra-status-indicator__label">{label}</span>
      ) : null}
    </span>
  );
});
