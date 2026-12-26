import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";
import { getHeadingTag, type HeadingLevel } from "../../internal/heading.js";

type CardPadding = "sm" | "md" | "lg";
type CardSurface = "surface" | "raised" | "input";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  actions?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  headingLevel?: HeadingLevel;
  media?: ReactNode;
  padding?: CardPadding;
  surface?: CardSurface;
  title?: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({
  actions,
  children,
  className,
  description,
  footer,
  headingLevel,
  media,
  padding = "md",
  surface = "surface",
  title,
  ...props
}, ref) {
  const Heading = getHeadingTag(headingLevel);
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
      {title || description || actions ? (
        <div className="gridra-card__header">
          <div className="gridra-card__heading-group">
            {title ? <Heading className="gridra-card__heading">{title}</Heading> : null}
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
