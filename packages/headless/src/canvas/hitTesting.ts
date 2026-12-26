import type { Rect } from "@gridra-ui/core";
import { getConnectionRect, getNodeRect, rectsIntersect, type GridMetrics } from "./geometry.js";
import type { CanvasNodeData, CanvasConnection } from "./types.js";

export function hitTestNodes<TNode extends CanvasNodeData>(
  nodes: TNode[], selectionRect: Rect, metrics: GridMetrics,
): string[] {
  if (selectionRect.width === 0 && selectionRect.height === 0) return [];
  return nodes.filter((node) => rectsIntersect(selectionRect, getNodeRect(node.placement, metrics))).map((node) => node.id);
}

export function hitTestConnections<TNode extends CanvasNodeData>(
  connections: CanvasConnection[], nodes: TNode[], selectionRect: Rect, metrics: GridMetrics,
): CanvasConnection[] {
  if (selectionRect.width === 0 && selectionRect.height === 0) return [];
  const rects = new Map(nodes.map((node) => [node.id, getNodeRect(node.placement, metrics)]));
  return connections.filter((connection) => {
    const source = rects.get(connection.sourceId);
    const target = rects.get(connection.targetId);
    return source && target && rectsIntersect(selectionRect, getConnectionRect(source, target));
  });
}
