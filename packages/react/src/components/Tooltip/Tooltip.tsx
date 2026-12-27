import { useTooltip, type Side, type ComponentSize } from "@gridra-ui/headless";
import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { getLayerStyle } from "../../internal/layerStyle.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";

type TooltipSize = ComponentSize;

export interface TooltipProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "content" | "children" | "onChange"
> {
  children: ReactElement<Record<string, unknown>>;
  content: ReactNode;
  side?: Side;
  size?: TooltipSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  openDelay?: number;
  disabled?: boolean;
}

const TOOLTIP_OFFSET = 8;

export function Tooltip({
  children,
  className,
  content,
  defaultOpen = false,
  disabled = false,
  onOpenChange,
  open,
  openDelay,
  side = "top",
  size = "md",
  style,
  ...props
}: TooltipProps) {
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    resolvedSide,
    getTriggerProps,
    getContentProps,
  } = useTooltip({
    open,
    defaultOpen,
    onOpenChange,
    openDelay,
    disabled,
    side,
    offset: TOOLTIP_OFFSET,
  });
  const anchorProps = getTriggerProps<HTMLElement>(
    isValidElement(children)
      ? { ...children.props, ref: getChildRef<HTMLElement>(children) }
      : {},
  );
  const portalTheme = usePortalTheme(
    triggerRef,
    undefined,
    isOpen && !disabled && portalMounted,
  );
  const tooltipClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-tooltip",
    `gridra-tooltip--${resolvedSide}`,
    `gridra-tooltip--${size}`,
    className,
  );

  // id / role / ref と座標(top / left)・位置指定はgetContentPropsが付与する。
  const contentProps = getContentProps({
    ...props,
    className: tooltipClassName,
    style: getLayerStyle(
      portalTheme.style,
      style,
      "--gridra-tooltip-max-width",
    ),
  });
  const portalTarget = getPortalTarget();

  // cloneElementできないchildrenはアンカーとして成立しないため描画しない。
  if (!isValidElement(children)) {
    return null;
  }

  return (
    <>
      {/* アンカーは元のDOM位置に残し、説明要素だけをPortal先へ分離する。 */}
      {cloneElement(children, anchorProps)}
      {/* Portal先でもテーマとARIA参照を維持したTooltipだけを開いている間描画する。 */}
      {isOpen && !disabled && portalMounted && portalTarget
        ? createPortal(
            <div {...contentProps}>{content}</div>,
            portalTarget,
          )
        : null}
    </>
  );
}
