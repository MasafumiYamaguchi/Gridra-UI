import type { ComponentSize } from "@gridra-ui/headless";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { getHeadingTag, type HeadingLevel } from "../../internal/heading.js";

type EmptyStateSize = ComponentSize;

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  actions?: ReactNode;
  children?: ReactNode;
  description?: ReactNode;
  headingLevel?: HeadingLevel;
  icon?: ReactNode;
  size?: EmptyStateSize;
  title?: ReactNode;
}

export function EmptyState({
  actions,
  children,
  className,
  description,
  headingLevel,
  icon,
  size = "md",
  title,
  ...props
}: EmptyStateProps) {
  const Heading = getHeadingTag(headingLevel);
  // EmptyStateは空状態の意味づけよりも、icon/content/actionsの配置slotを提供する責務に絞る。
  const rootClassName = cx(
    "gridra-empty-state",
    `gridra-empty-state--${size}`,
    className,
  );

  return (
    <div className={rootClassName} {...props}>
      {icon ? (
        <div aria-hidden="true" className="gridra-empty-state__icon">
          {icon}
        </div>
      ) : null}
      <div className="gridra-empty-state__content">
        {title ? (
          <Heading className="gridra-empty-state__heading">{title}</Heading>
        ) : null}
        {description ? (
          <div className="gridra-empty-state__description">{description}</div>
        ) : null}
        {children ? (
          <div className="gridra-empty-state__body">{children}</div>
        ) : null}
      </div>
      {actions ? (
        <div className="gridra-empty-state__actions">{actions}</div>
      ) : null}
    </div>
  );
}
