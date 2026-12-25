import type { LabelHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export interface GridraLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

export function GridraLabel({ className, ...props }: GridraLabelProps) {
  return <label className={cx("gridra-label", className)} {...props} />;
}
