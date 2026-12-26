import { useId, type ReactNode } from "react";
import { isNumericString } from "../internal/number.js";

export interface InspectorPlacement {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface InspectorNode {
  id: string;
  label?: ReactNode;
  placement: InspectorPlacement;
}

export type InspectorPatch = Partial<{
  label: ReactNode;
  placement: Partial<InspectorPlacement>;
}>;

export interface UseInspectorPanelOptions {
  selectedNode?: InspectorNode | null;
  disabled?: boolean;
  onChange?: (patch: InspectorPatch) => void;
  onCommit?: () => void;
}

/** 選択ノードの編集を検証し、controlledなpatchだけを通知する。 */
export function useInspectorPanel({
  selectedNode,
  disabled = false,
  onChange,
  onCommit,
}: UseInspectorPanelOptions = {}) {
  const fieldId = useId();
  // 未選択はnullに統一し、利用側が型ガードとして使えるよう絞り込んだ値を返す。
  const node = selectedNode ?? null;
  const hasSelection = node != null;

  // 設定がdisabledまたは選択されていない場合は、onChangeを呼び出さない
  const handleLabelChange = (value: string) => {
    if (disabled || !hasSelection) {
      return;
    }

    onChange?.({ label: value });
  };

  const handlePlacementChange = (
    key: keyof InspectorPlacement,
    value: string,
  ) => {
    if (disabled || !hasSelection) {
      return;
    }

    if (!isNumericString(value)) {
      return;
    }

    onChange?.({ placement: { [key]: Number(value) } });
  };

  const commit = () => {
    if (!disabled && hasSelection) onCommit?.();
  };

  return {
    fieldId,
    hasSelection,
    selectedNode: node,
    handleLabelChange,
    handlePlacementChange,
    commit,
  };
}
