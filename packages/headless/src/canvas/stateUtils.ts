import type { CanvasNodeData, CanvasState } from "./types.js";
import { connectionsEqual } from "./connectionUtils.js";

function arraysEqual<T>(first: T[], second: T[], equals: (a: T, b: T) => boolean = Object.is) {
  return first === second || (first.length === second.length && first.every((item, index) => equals(item, second[index])));
}

type Comparators<TNode extends CanvasNodeData> = {
  [K in keyof CanvasState<TNode>]: (a: CanvasState<TNode>[K], b: CanvasState<TNode>[K]) => boolean;
};
const stateComparators: Comparators<CanvasNodeData> = {
  nodes: Object.is,
  selectedIds: arraysEqual,
  connections: (a, b) => arraysEqual(a, b, connectionsEqual),
  selectedConnections: (a, b) => arraysEqual(a, b, connectionsEqual),
};

/** 状態項目を追加したら、対応する比較関数も型チェックで要求する。 */
export function canvasStatesEqual<TNode extends CanvasNodeData>(first: CanvasState<TNode>, second: CanvasState<TNode>): boolean {
  const comparators: Comparators<TNode> = stateComparators;
  const equalField = <K extends keyof CanvasState<TNode>>(key: K) => comparators[key](first[key], second[key]);
  return (Object.keys(comparators) as (keyof CanvasState<TNode>)[]).every(equalField);
}
