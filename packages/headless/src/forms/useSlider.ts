import { useState, type InputHTMLAttributes, type ChangeEvent } from "react";
import { composeHandlers } from "../internal/composeHandlers.js";
import type { MergeProps } from "../internal/getterProps.js";

type SliderInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export interface UseSliderOptions extends SliderInputProps {
  /** 値を数値で受け取る。イベントが必要な時はonChangeを使う。 */
  onValueChange?: (next: number) => void;
}

/** native rangeと表示値のcontrolled/uncontrolled状態を共有する。 */
export function useSlider({
  value,
  defaultValue,
  min,
  onChange,
  onValueChange,
  ...props
}: UseSliderOptions = {}): {
  displayNumericValue: number;
  inputProps: MergeProps<SliderInputProps, {
    defaultValue: InputHTMLAttributes<HTMLInputElement>["defaultValue"];
    min: InputHTMLAttributes<HTMLInputElement>["min"];
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    type: "range";
    value: InputHTMLAttributes<HTMLInputElement>["value"];
  }>;
} {
  // value未指定時に表示ラベルを更新するため、内部の数値表現を保持する。
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    getDisplayValue(defaultValue ?? min ?? 0),
  );
  // input本体と同様に、valueがあればcontrolledな値を表示へ優先する。
  const displayNumericValue =
    value === undefined ? uncontrolledValue : getDisplayValue(value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // controlled時は表示に使われないが、uncontrolledへ戻った場合に備えて常に更新する。
    // 表示値用stateを更新した後、ネイティブのonChangeもそのまま通知する。
    const next = getDisplayValue(event.currentTarget.value);
    setUncontrolledValue(next);
    composeHandlers(onChange, () => onValueChange?.(next))(event);
  };

  return {
    displayNumericValue,
    inputProps: {
      defaultValue,
      min,
      onChange: handleChange,
      type: "range",
      value,
      ...props,
    } satisfies InputHTMLAttributes<HTMLInputElement>,
  };
}

function getDisplayValue(value: string | number | readonly string[]): number {
  // input属性が許容する複数の値型を、表示用の有限な数値へ統一する。
  if (Array.isArray(value)) {
    const n = Number(value[0] ?? 0);

    return Number.isFinite(n) ? n : 0;
  }

  const n = Number(value);

  return Number.isFinite(n) ? n : 0;
}
