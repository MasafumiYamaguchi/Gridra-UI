import type { Cell } from "@gridra-ui/core";
import { useId, type ReactNode } from "react";
import { isNumericString } from "../internal/number.js";

export interface InspectorNode {
  id: string;
  label?: ReactNode;
  cell: Cell;
}

// labelは入力欄から届くため、必ず文字列になる。
export type InspectorPatch = Partial<{
  label: string;
  cell: Partial<Cell>;
}>;

export interface UseInspectorPanelOptions {
  node?: InspectorNode | null;
  disabled?: boolean;
  onPatch?: (patch: InspectorPatch) => void;
  onCommit?: () => void;
}

/** 選択ノードの編集を検証し、controlledなpatchだけを通知する。 */
export function useInspectorPanel({
  node: selected,
  disabled = false,
  onPatch,
  onCommit,
}: UseInspectorPanelOptions = {}) {
  const fieldId = useId();
  // 未選択はnullに統一し、利用側が型ガードとして使えるよう絞り込んだ値を返す。
  const node = selected ?? null;
  const hasSelection = node != null;

  // 設定がdisabledまたは選択されていない場合は、onPatchを呼び出さない
  const changeLabel = (value: string) => {
    if (disabled || !hasSelection) {
      return;
    }

    onPatch?.({ label: value });
  };

  const changeCell = (key: keyof Cell, value: string) => {
    if (disabled || !hasSelection) {
      return;
    }

    if (!isNumericString(value)) {
      return;
    }

    onPatch?.({ cell: { [key]: Number(value) } });
  };

  const commit = () => {
    if (!disabled && hasSelection) onCommit?.();
  };

  return {
    fieldId,
    hasSelection,
    node,
    changeLabel,
    changeCell,
    commit,
  };
}
