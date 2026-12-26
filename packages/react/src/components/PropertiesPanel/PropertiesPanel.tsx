import {
  usePropertiesPanel,
  type PropertiesNode,
  type PropertiesSchema,
  type PropertiesValue,
  type PropertiesPatch,
  type PropertyField,
} from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { mergeLabels, useLabels, type Labels } from "../../internal/labels.js";
import { Field } from "../Field/index.js";
import { Input } from "../Input/index.js";
import { Panel } from "../Panel/index.js";
import { Select } from "../Select/index.js";
import { Switch } from "../Switch/index.js";

export type {
  PropertiesNode,
  PropertiesSchema,
  PropertiesValue,
  PropertiesPatch,
  PropertyField,
};

// 編集の通知はonPatchだけにする。onChangeを受け取ると、古い書き方が型エラーにならずイベントを受け取ってしまう
export interface PropertiesPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange" | "title"
> {
  node?: PropertiesNode | null;
  schema?: PropertiesSchema;
  onPatch?: (patch: PropertiesPatch) => void;
  disabled?: boolean;
  labels?: Partial<Labels["propertiesPanel"]>;
}

export function PropertiesPanel({
  className,
  disabled = false,
  labels,
  node,
  onPatch,
  schema,
  ...props
}: PropertiesPanelProps) {
  const text = mergeLabels(useLabels().propertiesPanel, labels);
  const {
    fieldId,
    hasSelection,
    fields,
    hasFields,
    changeValue,
    changeNumber,
    getFieldValue,
    getNumberFieldValue,
  } = usePropertiesPanel({
    node,
    schema,
    onPatch,
    disabled,
  });

  return (
    <Panel
      className={cx("gridra-properties-panel", className)}
      {...props}
      title={text.title}
    >
      {hasSelection && hasFields ? (
        <div className="gridra-properties-panel__fields">
          {fields.map((field) => {
            const fieldValue = getFieldValue(field);

            if (field.kind === "text") {
              return (
                <Field
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <Input
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    onChange={(event) =>
                      changeValue(field.id, event.target.value)
                    }
                    type="text"
                    value={String(fieldValue ?? "")}
                  />
                </Field>
              );
            }

            if (field.kind === "number") {
              return (
                <Field
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <Input
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    max={field.max}
                    min={field.min}
                    onChange={(event) =>
                      changeNumber(field.id, event.target.value)
                    }
                    step={field.step}
                    type="number"
                    value={getNumberFieldValue(field)}
                  />
                </Field>
              );
            }

            if (field.kind === "select") {
              return (
                <Field
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <Select
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    onChange={(event) =>
                      changeValue(field.id, event.target.value)
                    }
                    value={String(fieldValue ?? "")}
                  >
                    {(field.options ?? []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              );
            }

            if (field.kind === "toggle") {
              return (
                <Field
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <Switch
                    checked={Boolean(fieldValue)}
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    onCheckedChange={(checked) =>
                      changeValue(field.id, checked)
                    }
                  />
                </Field>
              );
            }

            // Unknown kind: skip for forward compatibility
            return null;
          })}
        </div>
      ) : (
        <div className="gridra-properties-panel__empty">
          <span className="gridra-properties-panel__empty-text">
            {text.empty}
          </span>
        </div>
      )}
    </Panel>
  );
}
