import { useMemo, type ReactNode } from "react";
import { LabelsContext, mergeLabels, useLabels, type Labels } from "../../internal/labels.js";

export type { Labels } from "../../internal/labels.js";

export interface LabelsProviderProps {
  /** 部品ごと、文言ごとに、変えるものだけを指定する。 */
  labels: { [K in keyof Labels]?: Partial<Labels[K]> };
  children?: ReactNode;
}

/** 中にある部品の文言をまとめて指定する。入れ子にすると、外側の指定へ文言ごとに重ねる。 */
export function LabelsProvider({ children, labels }: LabelsProviderProps) {
  const outer = useLabels();
  const value = useMemo(() => {
    const merged: Record<string, object> = { ...outer };
    for (const key of Object.keys(labels) as (keyof Labels)[]) {
      merged[key] = mergeLabels<object>(outer[key], labels[key]);
    }

    return merged as unknown as Labels;
  }, [outer, labels]);

  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}
