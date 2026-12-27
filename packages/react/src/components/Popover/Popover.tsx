import { usePopover, type Side, type ComponentSize } from "@gridra-ui/headless";
import { FieldContext } from "@gridra-ui/headless/internal";
import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { renderLayerContent, type LayerContent } from "../../internal/layerContent.js";
import { getLayerStyle } from "../../internal/layerStyle.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";

type PopoverSize = ComponentSize;

export interface PopoverProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "content" | "children" | "onChange"
> {
  trigger: ReactElement<Record<string, unknown>>;
  children: LayerContent;
  side?: Side;
  size?: PopoverSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
}

const POPOVER_OFFSET = 6;

export function Popover({
  children,
  className,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  defaultOpen = false,
  disabled = false,
  onOpenChange,
  open,
  side = "bottom",
  size = "md",
  style,
  trigger,
  ...props
}: PopoverProps) {
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    resolvedSide,
    getTriggerProps,
    getContentProps,
    close,
  } = usePopover({
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    closeOnEscape,
    closeOnOutsidePress,
    side,
    offset: POPOVER_OFFSET,
  });
  const anchorProps = getTriggerProps<HTMLElement>(
    isValidElement(trigger)
      ? { ...trigger.props, ref: getChildRef<HTMLElement>(trigger) }
      : {},
  );
  // Portal化してもテーマが揃うよう、アンカー側のテーマclassを引き継ぐ。
  const portalTheme = usePortalTheme(
    triggerRef,
    undefined,
    isOpen && !disabled && portalMounted,
  );
  const popoverClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-popover",
    `gridra-popover--${resolvedSide}`,
    `gridra-popover--${size}`,
    className,
  );

  // 座標(top / left)と位置指定はgetContentPropsが付与する。
  const contentProps = getContentProps({
    ...props,
    className: popoverClassName,
    style: getLayerStyle(
      portalTheme.style,
      style,
      "--gridra-popover-max-width",
    ),
  });
  const portalTarget = getPortalTarget();

  // cloneElementできないtriggerはアンカーとして成立しないため描画しない。
  if (!isValidElement(trigger)) {
    return null;
  }

  return (
    <>
      {/* アンカーは元のDOM位置に残し、浮動部分だけをPortal先へ分離する。 */}
      {cloneElement(trigger, anchorProps)}
      {isOpen && !disabled && portalMounted && portalTarget
        ? createPortal(
            <div {...contentProps}>
              {/* 外側のFieldのラベルやエラーを、中の入力欄に結び付けない。 */}
              <FieldContext.Provider value={null}>
                {renderLayerContent(children, close)}
              </FieldContext.Provider>
            </div>,
            portalTarget,
          )
        : null}
    </>
  );
}
