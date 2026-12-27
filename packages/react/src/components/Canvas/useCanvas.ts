import { useCanvas as useHeadlessCanvas, type CanvasNodeData, type UseCanvasOptions } from "@gridra-ui/headless";
import { mergeLabels, useLabels } from "../../internal/labels.js";

/** `@gridra-ui/headless` のuseCanvasに、LabelsProviderの文言を渡す。 */
export function useCanvas<TNode extends CanvasNodeData = CanvasNodeData>(
  options: UseCanvasOptions<TNode>,
): ReturnType<typeof useHeadlessCanvas<TNode>> {
  const labels = mergeLabels(useLabels().canvas, options.labels);

  return useHeadlessCanvas({ ...options, labels });
}
