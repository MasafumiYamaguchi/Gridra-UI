import type { HTMLAttributes, ReactNode } from "react";
import {
  useAccordion,
  type UseAccordionOptions,
} from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";

export type {
  AccordionType,
  AccordionValue,
} from "@gridra-ui/headless";

type AccordionSize = "sm" | "md" | "lg";

type AccordionVariant = "default" | "divided";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, "defaultValue">,
    UseAccordionOptions<AccordionItem> {
  items: AccordionItem[];
  size?: AccordionSize;
  variant?: AccordionVariant;
}

/** 振る舞いはheadlessに委譲し、Gridraの見出し・アイコン・余白を描画する。 */
export function Accordion({
  className,
  collapsible,
  defaultValue,
  items,
  onValueChange,
  size = "md",
  type = "single",
  value,
  variant = "default",
  ...props
}: AccordionProps) {
  const accordion = useAccordion({
    items,
    type,
    value,
    defaultValue,
    onValueChange,
    collapsible,
  });

  return (
    <div
      {...props}
      className={cx(
        "gridra-accordion",
        `gridra-accordion--${variant}`,
        `gridra-accordion--${size}`,
        className,
      )}
    >
      {accordion.items.map((item) => {
        const isOpen = accordion.isExpanded(item.id);

        return (
          <div
            key={item.id}
            className={cx(
              "gridra-accordion__item",
              item.disabled && "gridra-accordion__item--disabled",
              isOpen && "gridra-accordion__item--expanded",
            )}
          >
            <button
              {...accordion.getTriggerProps(item.id, {
                className: "gridra-accordion__header",
              })}
            >
              <span className="gridra-accordion__title">{item.title}</span>
              <span aria-hidden="true" className="gridra-accordion__icon" />
            </button>
            {isOpen ? (
              <div
                {...accordion.getPanelProps(item.id, {
                  className: "gridra-accordion__panel",
                })}
              >
                <div className="gridra-accordion__panel-content">
                  {item.content}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
