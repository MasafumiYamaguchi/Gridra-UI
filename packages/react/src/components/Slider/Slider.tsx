import { useSlider, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type SliderSize = ComponentSize;

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  /** showValueで表示する値の書式を決める。 */
  formatValue?: (value: number) => ReactNode;
  /** 値を数値で受け取る。イベントが必要な時はonChangeを使う。 */
  onValueChange?: (next: number) => void;
  showValue?: boolean;
  size?: SliderSize;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  sliderProps,
  ref,
) {
  const {
    className,
    defaultValue,
    formatValue,
    min,
    onChange,
    onValueChange,
    showValue = false,
    size = "md",
    value,
    ...props
  } = useFieldControl(sliderProps);
  const sliderClassName = cx("gridra-slider", `gridra-slider--${size}`, className);
  const { displayNumericValue, inputProps } = useSlider({
    value,
    defaultValue,
    min,
    onChange,
    onValueChange,
    ...props,
  });
  const input = <input className={sliderClassName} {...inputProps} ref={ref} />;

  if (!showValue) {
    return input;
  }

  const displayValue = formatValue
    ? formatValue(displayNumericValue)
    : displayNumericValue;

  return (
    <span className="gridra-slider-field">
      {input}
      <span className="gridra-slider-field__value">{displayValue}</span>
    </span>
  );
});
