import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type DescriptionListDensity = "compact" | "normal" | "relaxed";

export interface DescriptionListItem {
  description: ReactNode;
  id?: string;
  term: ReactNode;
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  density?: DescriptionListDensity;
  items?: DescriptionListItem[];
}

export function DescriptionList({
  children,
  className,
  density = "normal",
  items,
  ...props
}: DescriptionListProps) {
  // items指定時は一貫したdt/dd構造を生成し、children指定時は利用者が細かいマークアップを制御できる。
  const rootClassName = cx(
    "gridra-description-list",
    `gridra-description-list--${density}`,
    className,
  );

  return (
    <dl className={rootClassName} {...props}>
      {items
        ? items.map((item, index) => (
            <div
              className="gridra-description-list__item"
              key={item.id ?? index}
            >
              <dt className="gridra-description-list__term">{item.term}</dt>
              <dd className="gridra-description-list__description">
                {item.description}
              </dd>
            </div>
          ))
        : children}
    </dl>
  );
}
