import type { Tone } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export interface ErrorMessageProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  tone?: Tone;
}

export function ErrorMessage({
  children,
  className,
  icon,
  tone = "danger",
  ...props
}: ErrorMessageProps) {
  // Fieldなどから組み込まれる想定なので、role付与は親の文脈に任せて表示だけを担当する。
  const rootClassName = cx(
    "gridra-error-message",
    `gridra-error-message--${tone}`,
    className,
  );

  return (
    <div className={rootClassName} {...props}>
      {icon ? (
        <span aria-hidden="true" className="gridra-error-message__icon">
          {icon}
        </span>
      ) : null}
      <span className="gridra-error-message__text">{children}</span>
    </div>
  );
}
