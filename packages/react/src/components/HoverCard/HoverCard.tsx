import { useHoverCard, type Side, type ComponentSize } from "@gridra-ui/headless";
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

type HoverCardSize = ComponentSize;

// HTML属性とぶつかるcontent/children/onChangeは、アンカー・カード内容・開閉状態の意味に合わせて独自定義する。
export interface HoverCardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "content" | "children" | "onChange"
> {
  trigger: ReactElement<Record<string, unknown>>;
  children: LayerContent;
  side?: Side;
  size?: HoverCardSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  disabled?: boolean;
  closeOnEscape?: boolean;
}

const HOVER_CARD_OFFSET = 4;

export function HoverCard({
  children,
  className,
  closeDelay,
  closeOnEscape = true,
  defaultOpen = false,
  disabled = false,
  onOpenChange,
  open,
  openDelay,
  side = "bottom",
  size = "md",
  style,
  trigger,
  ...props
}: HoverCardProps) {
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    resolvedSide,
    getTriggerProps,
    getContentProps,
    close,
  } = useHoverCard({
    open,
    defaultOpen,
    onOpenChange,
    openDelay,
    closeDelay,
    disabled,
    closeOnEscape,
    side,
    offset: HOVER_CARD_OFFSET,
  });
  const portalTheme = usePortalTheme(
    triggerRef,
    undefined,
    isOpen && !disabled && portalMounted,
  );

  // triggerが有効なReact要素でない場合は何もレンダリングしない
  if (!isValidElement(trigger)) {
    console.warn("HoverCard: trigger must be a valid React element.");

    return null;
  }

  const anchorProps = getTriggerProps<HTMLElement>({
    ...trigger.props,
    ref: getChildRef<HTMLElement>(trigger),
  });
  const cardClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-hover-card",
    `gridra-hover-card--${resolvedSide}`,
    `gridra-hover-card--${size}`,
    className,
  );

  // 大きさは利用側のstyleで指定する。
  // id / role / ref、カード側のhover・focus処理、座標(top / left)・位置指定はgetContentPropsが付与する。
  const contentProps = getContentProps({
    ...props,
    className: cardClassName,
    style: getLayerStyle(
      portalTheme.style,
      style,
      "--gridra-hover-card-max-width",
      [
        "--gridra-hover-card-width",
        "--gridra-hover-card-min-width",
        "--gridra-hover-card-height",
        "--gridra-hover-card-min-height",
        "--gridra-hover-card-max-height",
      ],
    ),
  });
  const portalTarget = getPortalTarget();

  return (
    <>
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
