import { forwardRef, type LabelHTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label({ className, ...props }, ref) {
  return <label className={cx("gridra-label", className)} {...props} ref={ref} />;
});
