import {
  usePropertiesPanel,
  type PropertiesSchema,
  type PropertiesValue,
  type PropertiesPatch,
  type PropertyField,
} from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { Field } from "../Field/index.js";
import { Input } from "../Input/index.js";
import { Panel } from "../Panel/index.js";
import { Select } from "../Select/index.js";
import { Switch } from "../Switch/index.js";

export type {
  PropertiesSchema,
  PropertiesValue,
  PropertiesPatch,
  PropertyField,
};

export interface PropertiesPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange"
> {
  selectedNodeId?: string | null;
  selectedNodeType?: string | null;
  value?: PropertiesValue;
  schema?: PropertiesSchema;
  onChange?: (patch: PropertiesPatch) => void;
  disabled?: boolean;
}

export function PropertiesPanel({
  className,
  disabled = false,
  onChange,
  schema,
  selectedNodeId,
  selectedNodeType,
  value,
  ...props
}: PropertiesPanelProps) {
  const {
    fieldId,
    hasSelection,
    fields,
    hasFields,
    handleChange,
    changeNumber,
    getFieldValue,
    getNumberFieldValue,
  } = usePropertiesPanel({
    selectedNodeId,
    selectedNodeType,
    value,
    schema,
    onChange,
    disabled,
  });

  return (
    <Panel
      className={cx("gridra-properties-panel", className)}
      heading="Properties"
      {...props}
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
                      handleChange(field.id, event.target.value)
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
                      handleChange(field.id, event.target.value)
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
                      handleChange(field.id, checked)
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
            No properties available
          </span>
        </div>
      )}
    </Panel>
  );
}
