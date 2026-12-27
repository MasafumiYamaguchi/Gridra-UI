import { useDialog } from "@gridra-ui/headless";
import { FieldContext } from "@gridra-ui/headless/internal";
import {
  Children,
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../internal/classNames.js";
import { getChildRef } from "../../internal/getChildRef.js";
import { useLabels } from "../../internal/labels.js";
import { renderLayerContent, type LayerContent } from "../../internal/layerContent.js";
import { getPortalTarget } from "../../internal/theme.js";
import { usePortalTheme } from "../../internal/portalTheme.js";

type DialogSize = "sm" | "md" | "lg" | "fullscreen";

// HTML属性とぶつかるcontent/title/children/onChangeは、Dialogのslotと開閉状態の意味に合わせて独自定義する。
export interface DialogProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "content" | "title" | "children" | "onChange"
> {
  trigger?: ReactElement<Record<string, unknown>>;
  title: ReactNode;
  description?: ReactNode;
  children: LayerContent;
  /** 本文の下に並べるボタンなど。 */
  actions?: LayerContent;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (next: boolean, previous: boolean) => void;
  size?: DialogSize;
  closeLabel?: string;
  closeOnEscape?: boolean;
  closeOnOutsidePress?: boolean;
  showCloseButton?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

export function Dialog({
  actions,
  children,
  className,
  closeLabel,
  closeOnEscape = true,
  closeOnOutsidePress = true,
  defaultOpen = false,
  description,
  initialFocusRef,
  onOpenChange,
  open,
  showCloseButton = true,
  size = "md",
  style,
  title,
  trigger,
  ...props
}: DialogProps) {
  const text = useLabels().dialog;
  const {
    open: isOpen,
    portalMounted,
    triggerRef,
    titleId,
    descriptionId,
    close,
    getTriggerProps,
    getContentProps,
    getBackdropProps,
    getCloseProps,
  } = useDialog({
    open,
    defaultOpen,
    onOpenChange,
    closeOnEscape,
    closeOnOutsidePress,
    initialFocusRef,
    hasDescription: Boolean(description),
    id: props.id,
  });
  const triggerProps =
    trigger && isValidElement(trigger)
      ? getTriggerProps<HTMLElement>({
          ...trigger.props,
          ref: getChildRef<HTMLElement>(trigger),
        })
      : undefined;
  const portalTheme = usePortalTheme(
    triggerRef,
    undefined,
    isOpen && portalMounted,
  );
  const dialogClassName = cx(
    "gridra-dialog",
    `gridra-dialog--${size}`,
    className,
  );
  const backdropClassName = cx(
    "gridra-portal-root",
    portalTheme.className,
    "gridra-dialog__backdrop",
  );
  const portalTarget = getPortalTarget();
  // 関数の場合も、本文と同じく表示する時にだけ呼ぶ。
  const renderedActions =
    isOpen && portalMounted ? renderLayerContent(actions, close) : null;
  // 条件付きで書いたactionsが空になった時に、枠だけを残さない。
  const hasActions = Children.toArray(renderedActions).some(
    (child) => child !== "",
  );

  return (
    <>
      {trigger && isValidElement(trigger)
        ? cloneElement(trigger, triggerProps)
        : null}
      {isOpen && portalMounted && portalTarget
        ? createPortal(
            <div
              {...getBackdropProps({
                className: backdropClassName,
                style: portalTheme.style,
              })}
            >
              <div
                {...getContentProps(props)}
                className={dialogClassName}
                style={style}
              >
                {/* headerとfooterは、dialogの中ではページ全体のものとして読み上げられるため使わない。 */}
                <div className="gridra-dialog__header">
                  <h2 className="gridra-dialog__title" id={titleId}>
                    {title}
                  </h2>
                  {description ? (
                    <p
                      className="gridra-dialog__description"
                      id={descriptionId}
                    >
                      {description}
                    </p>
                  ) : null}
                  {showCloseButton ? (
                    <button
                      {...getCloseProps({
                        "aria-label": closeLabel ?? text.close,
                        className: "gridra-dialog__close",
                      })}
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  ) : null}
                </div>
                {/* 外側のFieldのラベルやエラーを、中の入力欄に結び付けない。 */}
                <div className="gridra-dialog__body">
                  <FieldContext.Provider value={null}>
                    {renderLayerContent(children, close)}
                  </FieldContext.Provider>
                </div>
                {hasActions ? (
                  <div className="gridra-dialog__actions">
                    <FieldContext.Provider value={null}>
                      {renderedActions}
                    </FieldContext.Provider>
                  </div>
                ) : null}
              </div>
            </div>,
            portalTarget,
          )
        : null}
    </>
  );
}
