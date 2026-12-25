import { forwardRef, type LabelHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export interface GridraLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

export const GridraLabel = forwardRef<HTMLLabelElement, GridraLabelProps>(function GridraLabel({ className, ...props }, ref) {
  return <label className={cx("gridra-label", className)} {...props} ref={ref} />;
});
