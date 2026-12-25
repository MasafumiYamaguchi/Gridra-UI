import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

export type GridraCardPadding = "sm" | "md" | "lg";
export type GridraCardSurface = "surface" | "raised" | "input";

export interface GridraCardProps extends HTMLAttributes<HTMLDivElement> {
  actions?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  heading?: ReactNode;
  media?: ReactNode;
  padding?: GridraCardPadding;
  surface?: GridraCardSurface;
}

export const GridraCard = forwardRef<HTMLDivElement, GridraCardProps>(function GridraCard({
  actions,
  children,
  className,
  description,
  footer,
  heading,
  media,
  padding = "md",
  surface = "surface",
  ...props
}, ref) {
  // Cardはslotの有無から構造classを決めるだけにし、各slotの中身の責務は呼び出し側に残す。
  const rootClassName = cx(
    "gridra-card",
    `gridra-card--${surface}`,
    `gridra-card--padding-${padding}`,
    Boolean(media) && "gridra-card--with-media",
    className,
  );

  return (
    <div className={rootClassName} {...props} ref={ref}>
      {media ? <div className="gridra-card__media">{media}</div> : null}
      {heading || description || actions ? (
        <div className="gridra-card__header">
          <div className="gridra-card__heading-group">
            {heading ? <div className="gridra-card__heading">{heading}</div> : null}
            {description ? (
              <div className="gridra-card__description">{description}</div>
            ) : null}
          </div>
          {actions ? <div className="gridra-card__actions">{actions}</div> : null}
        </div>
      ) : null}
      {children !== undefined && children !== null ? (
        <div className="gridra-card__body">{children}</div>
      ) : null}
      {footer ? <div className="gridra-card__footer">{footer}</div> : null}
    </div>
  );
});
