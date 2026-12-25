import { useGridraSlider } from "@gridra-ui/headless";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraSliderSize = "sm" | "md" | "lg";

export interface GridraSliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  showValue?: boolean;
  size?: GridraSliderSize;
  valueFormatter?: (value: number) => ReactNode;
}

export const GridraSlider = forwardRef<HTMLInputElement, GridraSliderProps>(function GridraSlider({
  className,
  defaultValue,
  min,
  onChange,
  showValue = false,
  size = "md",
  value,
  valueFormatter,
  ...props
}, ref) {
  const sliderClassName = cx("gridra-slider", `gridra-slider--${size}`, className);
  const { displayNumericValue, inputProps } = useGridraSlider({
    value,
    defaultValue,
    min,
    onChange,
    ...props,
  });
  const input = <input className={sliderClassName} {...inputProps} ref={ref} />;

  if (!showValue) {
    return input;
  }

  const displayValue = valueFormatter
    ? valueFormatter(displayNumericValue)
    : displayNumericValue;

  return (
    <span className="gridra-slider-field">
      {input}
      <span className="gridra-slider-field__value">{displayValue}</span>
    </span>
  );
});
