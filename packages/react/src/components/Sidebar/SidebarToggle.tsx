import { forwardRef, type ButtonHTMLAttributes } from "react";
import { useSidebarToggle } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";
import { mergeLabels, useLabels, type Labels } from "../../internal/labels.js";

export interface SidebarToggleProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-expanded"
> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  labels?: Partial<Labels["sidebarToggle"]>;
}

// Sidebar内蔵ボタンと、別の場所に置く開閉ボタンで同じ状態・表示を使う。
export const SidebarToggle = forwardRef<
  HTMLButtonElement,
  SidebarToggleProps
>(function SidebarToggle(
  {
    "aria-label": ariaLabel,
    className,
    labels,
    defaultOpen = false,
    disabled,
    onClick,
    onOpenChange,
    open,
    type = "button",
    ...props
  },
  ref,
) {
  const text = mergeLabels(useLabels().sidebarToggle, labels);
  const { open: currentOpen, getToggleProps } = useSidebarToggle({
    open,
    defaultOpen,
    onOpenChange,
    disabled,
  });

  return (
    <button
      aria-label={ariaLabel ?? (currentOpen ? text.close : text.open)}
      {...props}
      ref={ref}
      className={cx("gridra-sidebar-toggle", className)}
      {...getToggleProps({ onClick, type })}
    >
      <span aria-hidden="true" className="gridra-sidebar__toggle-line" />
      <span aria-hidden="true" className="gridra-sidebar__toggle-line" />
      <span aria-hidden="true" className="gridra-sidebar__toggle-line" />
    </button>
  );
});
