import {
  useGridraPropertiesPanel,
  type GridraNodePropertiesSchema,
  type GridraNodePropertiesValue,
  type GridraPropertiesPatch,
  type GridraPropertyFieldSchema,
} from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraField } from "../GridraField/index.js";
import { GridraInput } from "../GridraInput/index.js";
import { GridraPanel } from "../GridraPanel/index.js";
import { GridraSelect } from "../GridraSelect/index.js";
import { GridraSwitch } from "../GridraSwitch/index.js";

export type {
  GridraNodePropertiesSchema,
  GridraNodePropertiesValue,
  GridraPropertiesPatch,
  GridraPropertyFieldSchema,
};

export interface GridraPropertiesPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange"
> {
  selectedNodeId?: string | null;
  selectedNodeType?: string | null;
  value?: GridraNodePropertiesValue;
  schema?: GridraNodePropertiesSchema;
  onChange?: (patch: GridraPropertiesPatch) => void;
  disabled?: boolean;
}

export function GridraPropertiesPanel({
  className,
  disabled = false,
  onChange,
  schema,
  selectedNodeId,
  selectedNodeType,
  value,
  ...props
}: GridraPropertiesPanelProps) {
  const {
    fieldId,
    hasSelection,
    fields,
    hasFields,
    handleChange,
    changeNumber,
    getFieldValue,
    getNumberFieldValue,
  } = useGridraPropertiesPanel({
    selectedNodeId,
    selectedNodeType,
    value,
    schema,
    onChange,
    disabled,
  });

  return (
    <GridraPanel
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
                <GridraField
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <GridraInput
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    onChange={(event) =>
                      handleChange(field.id, event.target.value)
                    }
                    type="text"
                    value={String(fieldValue ?? "")}
                  />
                </GridraField>
              );
            }

            if (field.kind === "number") {
              return (
                <GridraField
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <GridraInput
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
                </GridraField>
              );
            }

            if (field.kind === "select") {
              return (
                <GridraField
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <GridraSelect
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
                  </GridraSelect>
                </GridraField>
              );
            }

            if (field.kind === "toggle") {
              return (
                <GridraField
                  htmlFor={`${fieldId}-${field.id}`}
                  key={field.id}
                  label={field.label}
                >
                  <GridraSwitch
                    checked={Boolean(fieldValue)}
                    data-testid={`property-${field.id}`}
                    id={`${fieldId}-${field.id}`}
                    disabled={disabled}
                    onCheckedChange={(checked) =>
                      handleChange(field.id, checked)
                    }
                  />
                </GridraField>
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
    </GridraPanel>
  );
}
