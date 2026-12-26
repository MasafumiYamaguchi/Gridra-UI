import { useId } from "react";
import { isFiniteNumber } from "../internal/number.js";

export interface PropertyField {
  id: string;
  label: string;
  kind: "text" | "number" | "select" | "toggle";
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

// ノード種別をキーに、その種別で表示するフィールド一覧を引けるようにする。
export type PropertiesSchema = Record<
  string,
  PropertyField[]
>;

export type PropertiesValue = Record<
  string,
  string | number | boolean
>;

// Canvasのノードをそのまま渡せるように、編集に使う項目だけを定義する。
export interface PropertiesNode {
  id: string;
  type?: string | null;
  // interfaceで定義した値もそのまま渡せるように、objectで受け取る。
  properties?: object;
}

// 変わった値だけを、nodeと同じ形で返す。
export interface PropertiesPatch {
  properties: PropertiesValue;
}

function formatNumberValue(value: unknown): number | "" {
  // 不正な値はinputへNaNを渡さず、未入力として表示する。
  return isFiniteNumber(value) ? value : "";
}

export interface UsePropertiesPanelOptions {
  node?: PropertiesNode | null;
  schema?: PropertiesSchema;
  onPatch?: (patch: PropertiesPatch) => void;
  disabled?: boolean;
}

/** schemaと選択情報から編集可能なプロパティとpatch操作を返す。 */
export function usePropertiesPanel({
  node,
  schema,
  onPatch,
  disabled = false,
}: UsePropertiesPanelOptions = {}) {
  const fieldId = useId();
  // 選択対象・型・schema・現在値が揃った場合だけ編集可能な状態とみなす。
  const type = node?.type;
  const properties = node?.properties as Record<string, unknown> | undefined;
  const hasSelection =
    node?.id != null &&
    type != null &&
    schema != null &&
    properties != null;

  // 選択がない・種別に対応するschemaがない場合は空配列にして、呼び出し側で非nullを保証する。
  const fields = hasSelection ? (schema[type] ?? []) : [];
  const hasFields = fields.length > 0;

  const changeValue = (
    id: string,
    nextValue: string | number | boolean,
  ) => {
    // 無効状態や選択情報が不足している場合は、patchを外部へ通知しない。
    if (disabled || !hasSelection) {
      return;
    }

    onPatch?.({ properties: { [id]: nextValue } });
  };

  const changeNumber = (id: string, raw: string) => {
    const parsed = Number(raw);

    // 空文字はNumber("")が0になるため、数値として扱わず除外する。
    if (raw.trim() === "" || !isFiniteNumber(parsed)) return;

    changeValue(id, parsed);
  };

  const getNumberFieldValue = (field: PropertyField) =>
    formatNumberValue(properties?.[field.id]);

  const getFieldValue = (field: PropertyField) => {
    const current = properties?.[field.id];

    if (field.kind === "number") return getNumberFieldValue(field);
    if (field.kind === "toggle") return Boolean(current);

    return String(current ?? "");
  };

  return {
    fieldId,
    hasSelection,
    fields,
    hasFields,
    changeValue,
    changeNumber,
    getFieldValue,
    getNumberFieldValue,
  };
}
