import {
  useInspectorPanel,
  type InspectorPatch,
  type InspectorNode,
} from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { Field } from "../Field/index.js";
import { Input } from "../Input/index.js";
import { Panel } from "../Panel/index.js";

export type {
  InspectorPatch,
  InspectorPlacement,
  InspectorNode,
} from "@gridra-ui/headless";

// HTML属性とぶつかるため、HTMLAttributesからonChangeを除外して独自定義する
// onChangeとonCommitに?オプションがついているのは、表示のみのときにonChangeやonCommitを指定しない場合があるため
export interface InspectorPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange"
> {
  selectedNode?: InspectorNode | null;
  onChange?: (patch: InspectorPatch) => void;
  onCommit?: () => void;
  disabled?: boolean;
}

export function InspectorPanel({
  className,
  disabled = false,
  onChange,
  onCommit,
  selectedNode,
  ...props
}: InspectorPanelProps) {
  const {
    fieldId,
    selectedNode: node,
    handleLabelChange,
    handlePlacementChange,
    commit,
  } = useInspectorPanel({ selectedNode, disabled, onChange, onCommit });

  // 以下data-testid属性は、テストで使用するためのものであり、UI上では表示されない
  return (
    <Panel
      className={cx("gridra-inspector-panel", className)}
      heading="Inspector"
      {...props}
    >
      {node ? (
        <div className="gridra-inspector-panel__fields">
          <Field htmlFor={`${fieldId}-label`} label="Label">
            <Input
              data-testid="inspector-label"
              id={`${fieldId}-label`}
              disabled={disabled}
              onChange={(event) => handleLabelChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commit();
                }
              }}
              type="text"
              value={String(node.label ?? "")}
            />
          </Field>
          <Field htmlFor={`${fieldId}-x`} label="X">
            <Input
              data-testid="inspector-x"
              id={`${fieldId}-x`}
              disabled={disabled}
              onChange={(event) =>
                handlePlacementChange("x", event.target.value)
              }
              type="number"
              value={node.placement.x}
            />
          </Field>
          <Field htmlFor={`${fieldId}-y`} label="Y">
            <Input
              data-testid="inspector-y"
              id={`${fieldId}-y`}
              disabled={disabled}
              onChange={(event) =>
                handlePlacementChange("y", event.target.value)
              }
              type="number"
              value={node.placement.y}
            />
          </Field>
          <Field htmlFor={`${fieldId}-w`} label="W">
            <Input
              data-testid="inspector-w"
              id={`${fieldId}-w`}
              disabled={disabled}
              onChange={(event) =>
                handlePlacementChange("w", event.target.value)
              }
              type="number"
              value={node.placement.w}
            />
          </Field>
          <Field htmlFor={`${fieldId}-h`} label="H">
            <Input
              data-testid="inspector-h"
              id={`${fieldId}-h`}
              disabled={disabled}
              onChange={(event) =>
                handlePlacementChange("h", event.target.value)
              }
              type="number"
              value={node.placement.h}
            />
          </Field>
        </div>
      ) : (
        <div className="gridra-inspector-panel__empty">
          <span className="gridra-inspector-panel__empty-text">
            No node selected
          </span>
        </div>
      )}
    </Panel>
  );
}
