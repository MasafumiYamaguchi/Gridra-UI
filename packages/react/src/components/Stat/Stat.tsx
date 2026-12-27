import type { ComponentSize, Tone } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type StatAlign = "start" | "center" | "end";
type StatSize = ComponentSize;

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  align?: StatAlign;
  description?: ReactNode;
  label?: ReactNode;
  size?: StatSize;
  tone?: Tone;
  value: ReactNode;
}

export function Stat({
  align = "start",
  className,
  description,
  label,
  size = "md",
  tone = "neutral",
  value,
  ...props
}: StatProps) {
  // size・tone・alignを独立したmodifierにし、表示内容と見た目の指定を分離する。
  const rootClassName = cx(
    "gridra-stat",
    `gridra-stat--${size}`,
    `gridra-stat--${tone}`,
    `gridra-stat--align-${align}`,
    className,
  );

  return (
    <div className={rootClassName} {...props}>
      {/* labelとdescriptionは任意だが、中心となるvalueは常に描画する。 */}
      {label ? <div className="gridra-stat__label">{label}</div> : null}
      <div className="gridra-stat__value">{value}</div>
      {description ? (
        <div className="gridra-stat__description">{description}</div>
      ) : null}
    </div>
  );
}
