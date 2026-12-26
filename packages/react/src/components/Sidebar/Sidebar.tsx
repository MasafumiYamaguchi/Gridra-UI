import { useSidebar } from "@gridra-ui/headless";
import {
  DEFAULT_SIDEBAR_MAX_WIDTH,
  DEFAULT_SIDEBAR_MIN_WIDTH,
  DEFAULT_SIDEBAR_OPEN_WIDTH,
} from "@gridra-ui/headless/internal";
import type { CSSProperties, HTMLAttributes } from "react";
import { useMemo } from "react";
import { formatCssLength, formatCssLengthWithMin } from "@gridra-ui/core/internal";

import { cx } from "../../internal/classNames.js";
import { SidebarToggle } from "./SidebarToggle.js";

type SidebarSide = "left" | "right";

export interface SidebarProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange"
> {
  side?: SidebarSide;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  width?: number | string;
  collapsedWidth?: number | string;
  resizable?: boolean;
  minWidth?: number;
  maxWidth?: number;
  toggleSize?: number | string;
}

const DEFAULT_TOGGLE_SIZE = 20;

export function Sidebar({
  children,
  className,
  collapsedWidth = 0,
  defaultOpen = true,
  maxWidth = DEFAULT_SIDEBAR_MAX_WIDTH,
  minWidth = DEFAULT_SIDEBAR_MIN_WIDTH,
  onKeyDown,
  onOpenChange,
  open,
  resizable = false,
  side = "left",
  style,
  toggleSize = DEFAULT_TOGGLE_SIZE,
  width = DEFAULT_SIDEBAR_OPEN_WIDTH,
  ...props
}: SidebarProps) {
  const {
    contentId,
    currentOpen,
    setCurrentOpen,
    openWidth,
    getSeparatorProps,
  } = useSidebar({
    side,
    open,
    defaultOpen,
    onOpenChange,
    width,
    resizable,
    minWidth,
    maxWidth,
    onKeyDown,
  });
  const collapsedLength = formatCssLength(collapsedWidth);
  const baseOpenLength = formatCssLength(width);
  // 手動リサイズ時だけpx値を使い、通常時は利用側のCSS長を保つ。
  const activeOpenWidth = resizable ? `${openWidth}px` : baseOpenLength;
  const sidebarWidth = currentOpen ? activeOpenWidth : collapsedLength;

  const sidebarClassName = cx("gridra-sidebar", `gridra-sidebar--${side}`, currentOpen ? "gridra-sidebar--open" : "gridra-sidebar--closed", resizable && "gridra-sidebar--resizable", className);

  const sidebarStyle = useMemo(
    () =>
      ({
        ...style,
        "--gridra-sidebar-width": sidebarWidth,
        "--gridra-sidebar-toggle-size": formatCssLengthWithMin(
          toggleSize,
          DEFAULT_TOGGLE_SIZE,
        ),
      }) as CSSProperties,
    [sidebarWidth, style, toggleSize],
  );

  return (
    <aside
      aria-expanded={currentOpen}
      className={sidebarClassName}
      style={sidebarStyle}
      {...props}
    >
      <SidebarToggle
        aria-controls={contentId}
        className="gridra-sidebar__toggle"
        open={currentOpen}
        onOpenChange={setCurrentOpen}
      />
      <div id={contentId} className="gridra-sidebar__content">
        {children}
      </div>
      {resizable ? (
        <div
          {...getSeparatorProps()}

          className="gridra-sidebar__separator"
        />
      ) : null}
    </aside>
  );
}
