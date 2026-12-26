import {
  useInspectorPanel,
  type InspectorPatch,
  type InspectorNode,
} from "@gridra-ui/headless";
import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { mergeLabels, useLabels, type Labels } from "../../internal/labels.js";
import { Field } from "../Field/index.js";
import { Input } from "../Input/index.js";
import { Panel } from "../Panel/index.js";

export type {
  InspectorPatch,
  InspectorNode,
} from "@gridra-ui/headless";

// onPatchとonCommitは、表示だけに使う場合は指定しないため省略できる
// 編集の通知はonPatchだけにする。onChangeを受け取ると、古い書き方が型エラーにならずイベントを受け取ってしまう
export interface InspectorPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onChange" | "title"
> {
  node?: InspectorNode | null;
  onPatch?: (patch: InspectorPatch) => void;
  onCommit?: () => void;
  disabled?: boolean;
  labels?: Partial<Labels["inspectorPanel"]>;
}

export function InspectorPanel({
  className,
  disabled = false,
  labels,
  node: selected,
  onCommit,
  onPatch,
  ...props
}: InspectorPanelProps) {
  const text = mergeLabels(useLabels().inspectorPanel, labels);
  const {
    fieldId,
    node,
    changeLabel,
    changeCell,
    commit,
  } = useInspectorPanel({ node: selected, disabled, onPatch, onCommit });

  // 以下data-testid属性は、テストで使用するためのものであり、UI上では表示されない
  return (
    <Panel
      className={cx("gridra-inspector-panel", className)}
      {...props}
      title={text.title}
    >
      {node ? (
        <div className="gridra-inspector-panel__fields">
          <Field htmlFor={`${fieldId}-label`} label={text.label}>
            <Input
              data-testid="inspector-label"
              id={`${fieldId}-label`}
              disabled={disabled}
              onChange={(event) => changeLabel(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commit();
                }
              }}
              type="text"
              value={String(node.label ?? "")}
            />
          </Field>
          <Field htmlFor={`${fieldId}-x`} label={text.column}>
            <Input
              data-testid="inspector-x"
              id={`${fieldId}-x`}
              disabled={disabled}
              onChange={(event) =>
                changeCell("column", event.target.value)
              }
              type="number"
              value={node.cell.column}
            />
          </Field>
          <Field htmlFor={`${fieldId}-y`} label={text.row}>
            <Input
              data-testid="inspector-y"
              id={`${fieldId}-y`}
              disabled={disabled}
              onChange={(event) =>
                changeCell("row", event.target.value)
              }
              type="number"
              value={node.cell.row}
            />
          </Field>
          <Field htmlFor={`${fieldId}-w`} label={text.columnSpan}>
            <Input
              data-testid="inspector-w"
              id={`${fieldId}-w`}
              disabled={disabled}
              onChange={(event) =>
                changeCell("columnSpan", event.target.value)
              }
              type="number"
              value={node.cell.columnSpan ?? 1}
            />
          </Field>
          <Field htmlFor={`${fieldId}-h`} label={text.rowSpan}>
            <Input
              data-testid="inspector-h"
              id={`${fieldId}-h`}
              disabled={disabled}
              onChange={(event) =>
                changeCell("rowSpan", event.target.value)
              }
              type="number"
              value={node.cell.rowSpan ?? 1}
            />
          </Field>
        </div>
      ) : (
        <div className="gridra-inspector-panel__empty">
          <span className="gridra-inspector-panel__empty-text">
            {text.empty}
          </span>
        </div>
      )}
    </Panel>
  );
}
