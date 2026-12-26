import { useRadio, type ComponentSize } from "@gridra-ui/headless";
import { useFieldControl } from "@gridra-ui/headless/internal";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../internal/classNames.js";

type RadioSize = ComponentSize;

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  description?: ReactNode;
  invalid?: boolean;
  label?: ReactNode;
  size?: RadioSize;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  radioProps,
  ref,
) {
  const {
    "aria-invalid": ariaInvalid,
    className,
    description,
    invalid = false,
    label,
    size = "md",
    ...props
  } = useFieldControl(radioProps, {
    supportsInvalid: true,
    hasControlDescription: Boolean(radioProps.description),
  });
  // id/descriptionId/aria-invalidの解決はuseRadioに任せ、Radio本体はlabel構造と見た目に集中する。
  const { descriptionId, inputProps } = useRadio({
    inputProps: { ...props, "aria-invalid": ariaInvalid },
    hasDescription: Boolean(description),
    invalid,
  });
  const radioClassName = cx(
    "gridra-radio",
    `gridra-radio--${size}`,
    invalid && "gridra-radio--invalid",
    className,
  );

  return (
    <label className={radioClassName}>
      <input className="gridra-radio__input" {...inputProps} ref={ref} />
      <span className="gridra-radio__mark" aria-hidden="true" />
      {label || description ? (
        <span className="gridra-radio__content">
          {label ? <span className="gridra-radio__label">{label}</span> : null}
          {description ? (
            // 説明はaria-describedby経由で読ませ、label内での重複読み上げを避ける。
            <span
              id={descriptionId}
              className="gridra-radio__description"
              aria-hidden="true"
            >
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
});
