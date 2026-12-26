import type { Tone } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { getHeadingTag, type HeadingLevel } from "../../internal/heading.js";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  actions?: ReactNode;
  headingLevel?: HeadingLevel;
  icon?: ReactNode;
  title?: ReactNode;
  tone?: Tone;
}

export function Alert({
  actions,
  children,
  className,
  headingLevel,
  icon,
  role,
  title,
  tone = "info",
  ...props
}: AlertProps) {
  const Heading = getHeadingTag(headingLevel);
  // Alert本体は表示構造だけを持ち、通知の緊急度はtoneから既定roleへ変換する。
  const alertClassName = cx(
    "gridra-alert",
    `gridra-alert--${tone}`,
    icon ? "gridra-alert--with-icon" : null,
    actions ? "gridra-alert--with-action" : null,
    className,
  );

  return (
    <div className={alertClassName} role={role ?? getDefaultRole(tone)} {...props}>
      {icon ? (
        <div className="gridra-alert__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <div className="gridra-alert__content">
        {title ? <Heading className="gridra-alert__heading">{title}</Heading> : null}
        {children ? <div className="gridra-alert__body">{children}</div> : null}
      </div>
      {actions ? <div className="gridra-alert__action">{actions}</div> : null}
    </div>
  );
}

// warning/dangerは即時通知、それ以外は穏やかなステータス通知として扱う。
function getDefaultRole(tone: Tone): "status" | "alert" {
  return tone === "warning" || tone === "danger" ? "alert" : "status";
}
