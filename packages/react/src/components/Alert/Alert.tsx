import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type AlertTone = "info" | "success" | "warning" | "danger";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  action?: ReactNode;
  heading?: ReactNode;
  icon?: ReactNode;
  tone?: AlertTone;
}

export function Alert({
  action,
  children,
  className,
  heading,
  icon,
  role,
  tone = "info",
  ...props
}: AlertProps) {
  // Alert本体は表示構造だけを持ち、通知の緊急度はtoneから既定roleへ変換する。
  const alertClassName = cx(
    "gridra-alert",
    `gridra-alert--${tone}`,
    icon ? "gridra-alert--with-icon" : null,
    action ? "gridra-alert--with-action" : null,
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
        {heading ? <div className="gridra-alert__heading">{heading}</div> : null}
        {children ? <div className="gridra-alert__body">{children}</div> : null}
      </div>
      {action ? <div className="gridra-alert__action">{action}</div> : null}
    </div>
  );
}

// warning/dangerは即時通知、それ以外は穏やかなステータス通知として扱う。
function getDefaultRole(tone: AlertTone): "status" | "alert" {
  return tone === "warning" || tone === "danger" ? "alert" : "status";
}
